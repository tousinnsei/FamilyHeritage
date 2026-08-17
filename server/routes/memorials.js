'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireRole, requireAuth } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const { userRank } = require('../utils/helpers');
const router = express.Router();

// ---------------- 逝者纪念 ----------------
router.get('/memorials', (req, res) => {
  const admin = req.query.admin === '1' && userRank(req.user) >= 2;
  const publishedOnly = admin ? '' : ' AND m.is_published=1';
  const rows = db.prepare(`SELECT m.*, p.name, p.portrait, p.birth_date, p.death_date, p.generation_char, p.generation_no,
    b.name AS branch_name, p.bio,
    (SELECT COUNT(*) FROM memorial_messages mm WHERE mm.memorial_id=m.id AND mm.status='approved') message_count,
    (SELECT COALESCE(SUM(c.count),0) FROM memorial_candles c WHERE c.memorial_id=m.id) candle_count
    FROM memorials m JOIN persons p ON p.id=m.person_id
    LEFT JOIN branches b ON b.id=p.branch_id
    WHERE p.status='approved'${publishedOnly}
    ORDER BY p.death_date IS NULL, p.death_date DESC`).all();
  res.json({ items: rows });
});

router.get('/memorials/:id', (req, res) => {
  const m = db.prepare(`SELECT m.*, p.name, p.portrait, p.birth_date, p.death_date, p.birth_place, p.death_place,
    p.generation_char, p.generation_no, p.is_ancestor, b.name AS branch_name, p.bio, p.courtesy_name, p.art_name,
    (SELECT COALESCE(SUM(c.count),0) FROM memorial_candles c WHERE c.memorial_id=m.id) candle_count
    FROM memorials m JOIN persons p ON p.id=m.person_id LEFT JOIN branches b ON b.id=p.branch_id
    WHERE m.id=? AND m.is_published=1`).get(Number(req.params.id));
  if (!m) return res.status(404).json({ error: '纪念页面不存在' });
  const messages = db.prepare('SELECT * FROM memorial_messages WHERE memorial_id=? AND status=\'approved\' ORDER BY id DESC').all(m.id);
  const life = db.prepare('SELECT * FROM life_events WHERE person_id=? ORDER BY year IS NULL, year, sort_order').all(m.person_id);
  const cemeteries = db.prepare(`SELECT c.* FROM cemeteries c WHERE c.status='approved' AND (c.person_id=? OR c.id IN (SELECT cemetery_id FROM cemetery_burials WHERE person_id=?))`).all(m.person_id, m.person_id);
  const photos = db.prepare(`SELECT f.id, f.file_path, f.title FROM entity_links l JOIN photos f ON f.id=l.to_id WHERE l.from_type='person' AND l.from_id=?`).all(m.person_id);
  const achievements = db.prepare('SELECT * FROM achievements WHERE person_id=? ORDER BY year IS NULL, year').all(m.person_id);
  const { getFamily } = require('../utils/helpers');
  const fam = getFamily(m.person_id);
  const famIds = [...fam.parents, ...fam.spouses, ...fam.children, ...fam.siblings];
  const relPeople = famIds.length ? db.prepare(`SELECT p.id, p.name, p.portrait, p.gender, p.generation_char, p.is_alive FROM persons p WHERE p.id IN (${famIds.map(() => '?').join(',')}) AND p.deleted_at IS NULL`).all(...famIds) : [];
  res.json({ ...m, messages, life_events: life, cemeteries, photos, achievements, family: { ...fam, people: relPeople } });
});

// 点烛致敬（家族成员及以上，每次 +1）
router.post('/memorials/:id/light', requireAuth, (req, res) => {
  const m = db.prepare('SELECT id FROM memorials WHERE id=?').get(Number(req.params.id));
  if (!m) return res.status(404).json({ error: '纪念页面不存在' });
  db.prepare('INSERT INTO memorial_candles(memorial_id,user_id,author_name,count) VALUES(?,?,?,1)')
    .run(m.id, req.user.id, req.user.display_name || req.user.username || null);
  const total = db.prepare('SELECT COALESCE(SUM(count),0) c FROM memorial_candles WHERE memorial_id=?').get(m.id).c;
  res.status(201).json({ total });
});

// 发布纪念（管理员/编辑 为逝者建立纪念页）
router.post('/memorials', requireRole(2), (req, res) => {
  const { person_id, title, epitaph, is_published } = req.body || {};
  if (!person_id) return res.status(400).json({ error: '请选择逝者' });
  const exists = db.prepare('SELECT id FROM memorials WHERE person_id=?').get(person_id);
  if (exists) return res.status(400).json({ error: '该逝者已有纪念页' });
  db.prepare("UPDATE persons SET is_deceased=1, is_alive=0 WHERE id=?").run(person_id);
  const r = db.prepare('INSERT INTO memorials(family_id,person_id,title,epitaph,is_published,created_by,updated_by) VALUES(1,?,?,?,?,?,?)')
    .run(person_id, title || '永远铭记', epitaph || null, is_published === false ? 0 : 1, req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/memorials/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'epitaph', 'is_published'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE memorials SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});

router.delete('/memorials/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM memorials WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 纪念留言 ----------------
router.get('/memorials/:id/messages', (req, res) => {
  res.json(db.prepare("SELECT * FROM memorial_messages WHERE memorial_id=? AND status='approved' ORDER BY id DESC").all(Number(req.params.id)));
});

// 留言（家族成员及以上；访客可填昵称）
router.post('/memorials/:id/messages', requireAuth, (req, res) => {
  const { content, author_name, photo } = req.body || {};
  if (!content) return res.status(400).json({ error: '留言内容不能为空' });
  const r = db.prepare('INSERT INTO memorial_messages(memorial_id,user_id,author_name,content,photo,is_public,status) VALUES(?,?,?,?,?,?,?)')
    .run(Number(req.params.id), req.user.id, author_name || req.user.display_name || req.user.username, content, photo || null, 1, 'approved');
  logContribution({ user: req.user, action: '留言', entity_type: 'memorial_message', entity_id: r.lastInsertRowid, detail: '在纪念页留言' });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.delete('/memorial-messages/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM memorial_messages WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 墓地 / 墓碑 ----------------
router.get('/cemeteries', (req, res) => {
  const { person_id } = req.query;
  let where = "c.status='approved'";
  const params = [];
  if (person_id) { where += ' AND (c.person_id=? OR c.id IN (SELECT cemetery_id FROM cemetery_burials WHERE person_id=?))'; params.push(Number(person_id), Number(person_id)); }
  const rows = db.prepare(`SELECT c.*, p.name AS person_name, p.portrait AS person_portrait, p.death_date, p.generation_char,
    (SELECT GROUP_CONCAT(file_path) FROM grave_photos gp WHERE gp.cemetery_id=c.id) photos_text
    FROM cemeteries c LEFT JOIN persons p ON p.id=c.person_id
    WHERE ${where} ORDER BY c.name, c.id`).all(...params);
  const burials = db.prepare(`SELECT cb.cemetery_id, cb.buried_date, cb.note, p.id AS person_id, p.name, p.portrait, p.birth_date, p.death_date, p.is_deceased, p.generation_char
    FROM cemetery_burials cb JOIN persons p ON p.id=cb.person_id WHERE p.deleted_at IS NULL`).all();
  const bMap = {};
  for (const b of burials) { (bMap[b.cemetery_id] = bMap[b.cemetery_id] || []).push(b); }
  const items = rows.map((c) => {
    const list = bMap[c.id] || [];
    if (c.person_id && !list.some((b) => b.person_id === c.person_id)) {
      list.unshift({ person_id: c.person_id, name: c.person_name, portrait: c.person_portrait, generation_char: c.generation_char });
    }
    return { ...c, burials: list };
  });
  res.json({ items });
});

router.get('/cemeteries/:id', (req, res) => {
  const c = db.prepare(`SELECT c.*, p.name AS person_name, p.portrait AS person_portrait FROM cemeteries c
    LEFT JOIN persons p ON p.id=c.person_id WHERE c.id=?`).get(Number(req.params.id));
  if (!c) return res.status(404).json({ error: '墓地不存在' });
  const photos = db.prepare('SELECT * FROM grave_photos WHERE cemetery_id=? ORDER BY id').all(c.id);
  const burials = db.prepare(`SELECT cb.id, cb.buried_date, cb.note, p.id AS person_id, p.name, p.portrait, p.birth_date, p.death_date, p.is_deceased, p.generation_char
    FROM cemetery_burials cb JOIN persons p ON p.id=cb.person_id WHERE cb.cemetery_id=? AND p.deleted_at IS NULL`).all(c.id);
  if (c.person_id && !burials.some((b) => b.person_id === c.person_id)) {
    burials.unshift({ person_id: c.person_id, name: c.person_name, portrait: c.person_portrait });
  }
  const migrations = db.prepare(`SELECT gm.*, fc.name AS from_name, tc.name AS to_name
    FROM grave_migrations gm LEFT JOIN cemeteries fc ON fc.id=gm.from_cemetery_id LEFT JOIN cemeteries tc ON tc.id=gm.to_cemetery_id
    WHERE gm.status='approved' AND (gm.from_cemetery_id=? OR gm.to_cemetery_id=?) ORDER BY gm.migrate_year IS NULL, gm.migrate_year`).all(c.id, c.id);
  res.json({ ...c, photos, burials, migrations });
});

router.post('/cemeteries', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.name) return res.status(400).json({ error: '墓地名称不能为空' });
  const r = db.prepare(`INSERT INTO cemeteries(family_id,name,park_name,area,plot,row_no,col_no,grave_no,tombstone_no,vault_no,address,lat,lng,buried_date,portrait_photo,side_photo,panorama_photo,entrance_photo,road_photo,diagram_path,diagram_marker_x,diagram_marker_y,epitaph,stone_text,stone_history,route_note,person_id,note,status,created_by,updated_by)
    VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    d.name, d.park_name || null, d.area || null, d.plot || null, d.row_no || null, d.col_no || null,
    d.grave_no || null, d.tombstone_no || null, d.vault_no || null, d.address || null, d.lat ?? null, d.lng ?? null,
    d.buried_date || null, d.portrait_photo || null, d.side_photo || null, d.panorama_photo || null,
    d.entrance_photo || null, d.road_photo || null, d.diagram_path || null, d.diagram_marker_x ?? null, d.diagram_marker_y ?? null,
    d.epitaph || null, d.stone_text || null, d.stone_history || null, d.route_note || null, d.person_id || null, d.note || null,
    'approved', req.user.id, req.user.id);
  if (d.person_id) {
    db.prepare('INSERT OR IGNORE INTO cemetery_burials(cemetery_id,person_id,buried_date) VALUES(?,?,?)').run(r.lastInsertRowid, Number(d.person_id), d.buried_date || null);
  }
  logContribution({ user: req.user, action: '添加', entity_type: 'cemetery', entity_id: r.lastInsertRowid, detail: `新增墓地「${d.name}」` });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/cemeteries/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['name', 'park_name', 'area', 'plot', 'row_no', 'col_no', 'grave_no', 'tombstone_no', 'vault_no',
    'address', 'lat', 'lng', 'buried_date', 'portrait_photo', 'side_photo', 'panorama_photo', 'entrance_photo',
    'road_photo', 'diagram_path', 'diagram_marker_x', 'diagram_marker_y', 'epitaph', 'stone_text', 'stone_history', 'route_note', 'person_id', 'note'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE cemeteries SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  if ('person_id' in d && d.person_id) {
    db.prepare('INSERT OR IGNORE INTO cemetery_burials(cemetery_id,person_id,buried_date) VALUES(?,?,?)').run(Number(req.params.id), Number(d.person_id), d.buried_date || null);
  }
  res.json({ ok: true });
});

router.delete('/cemeteries/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM cemeteries WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// 墓地安葬者管理（一个墓地可安葬多位逝者）
router.post('/cemeteries/:id/burials', requireRole(2), (req, res) => {
  const { person_id, buried_date, note } = req.body || {};
  if (!person_id) return res.status(400).json({ error: '请选择安葬者' });
  const r = db.prepare('INSERT OR IGNORE INTO cemetery_burials(cemetery_id,person_id,buried_date,note) VALUES(?,?,?,?)')
    .run(Number(req.params.id), Number(person_id), buried_date || null, note || null);
  res.status(201).json({ id: r.lastInsertRowid });
});

router.delete('/cemeteries/:id/burials/:person_id', requireRole(2), (req, res) => {
  db.prepare('DELETE FROM cemetery_burials WHERE cemetery_id=? AND person_id=?').run(Number(req.params.id), Number(req.params.person_id));
  res.json({ ok: true });
});

// 迁葬记录
router.get('/cemeteries/:id/migrations', (req, res) => {
  const cid = Number(req.params.id);
  res.json(db.prepare(`SELECT gm.*, p.name AS person_name, fc.name AS from_name, tc.name AS to_name
    FROM grave_migrations gm LEFT JOIN persons p ON p.id=gm.person_id
    LEFT JOIN cemeteries fc ON fc.id=gm.from_cemetery_id LEFT JOIN cemeteries tc ON tc.id=gm.to_cemetery_id
    WHERE gm.status='approved' AND (gm.from_cemetery_id=? OR gm.to_cemetery_id=?) ORDER BY gm.migrate_year IS NULL, gm.migrate_year`).all(cid, cid));
});

router.post('/grave-migrations', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.person_id || (!d.from_cemetery_id && !d.to_cemetery_id)) return res.status(400).json({ error: '请填写安葬者与原/新墓地' });
  const r = db.prepare(`INSERT INTO grave_migrations(family_id,person_id,from_cemetery_id,to_cemetery_id,migrate_date,migrate_year,reason,note,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?)`)
    .run(Number(d.person_id), d.from_cemetery_id || null, d.to_cemetery_id || null, d.migrate_date || null,
      d.migrate_year != null ? Number(d.migrate_year) : (d.migrate_date ? Number(String(d.migrate_date).slice(0, 4)) : null),
      d.reason || null, d.note || null, 'approved', req.user.id, req.user.id);
  logContribution({ user: req.user, action: '添加', entity_type: 'grave_migration', entity_id: r.lastInsertRowid, detail: '新增迁葬记录' });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/grave-migrations/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['person_id', 'from_cemetery_id', 'to_cemetery_id', 'migrate_date', 'migrate_year', 'reason', 'note'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE grave_migrations SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});

router.delete('/grave-migrations/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM grave_migrations WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// 清明祭扫：按墓地分组的逝者清单
router.get('/qingming', (req, res) => {
  const cemeteries = db.prepare(`SELECT c.id, c.name, c.park_name, c.area, c.plot, c.row_no, c.col_no, c.grave_no, c.address, c.lat, c.lng
    FROM cemeteries c WHERE c.status='approved' AND (c.lat IS NOT NULL OR c.address IS NOT NULL) ORDER BY c.name`).all();
  const burials = db.prepare(`SELECT cb.cemetery_id, p.id AS person_id, p.name, p.portrait, p.birth_date, p.death_date, p.generation_char
    FROM cemetery_burials cb JOIN persons p ON p.id=cb.person_id WHERE p.deleted_at IS NULL AND p.is_deceased=1`).all();
  const primaries = db.prepare(`SELECT c.id AS cemetery_id, p.id AS person_id, p.name, p.portrait, p.birth_date, p.death_date, p.generation_char
    FROM cemeteries c JOIN persons p ON p.id=c.person_id WHERE c.person_id IS NOT NULL AND p.deleted_at IS NULL AND p.is_deceased=1`).all();
  const m = {};
  for (const b of burials) (m[b.cemetery_id] = m[b.cemetery_id] || []).push(b);
  for (const b of primaries) { if (!(m[b.cemetery_id] || []).some((x) => x.person_id === b.person_id)) (m[b.cemetery_id] = m[b.cemetery_id] || []).push(b); }
  res.json({ items: cemeteries.map((c) => ({ ...c, persons: m[c.id] || [] })).filter((c) => c.persons.length) });
});

// 墓碑照片
router.post('/cemeteries/:id/photos', requireRole(2), (req, res) => {
  const { category, file_path, note } = req.body || {};
  if (!file_path) return res.status(400).json({ error: '请提供照片路径' });
  const r = db.prepare('INSERT INTO grave_photos(cemetery_id,category,file_path,note) VALUES(?,?,?,?)')
    .run(Number(req.params.id), category || '墓碑', file_path, note || null);
  res.status(201).json({ id: r.lastInsertRowid });
});

router.delete('/grave-photos/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM grave_photos WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
