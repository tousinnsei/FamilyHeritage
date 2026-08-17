'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const router = express.Router();

// ---------------- 地点 ----------------
router.get('/locations', (req, res) => {
  const rows = db.prepare(`SELECT l.*, (SELECT COUNT(*) FROM family_events e WHERE e.location_id=l.id) event_count,
    (SELECT COUNT(*) FROM cemeteries c WHERE c.address=l.address) grave_hint
    FROM locations l WHERE l.status='approved' ORDER BY l.id`).all();
  res.json({ items: rows });
});

router.get('/locations/categories', (req, res) => {
  res.json(['祖籍', '出生地', '居住地', '迁徙地', '老宅', '祠堂', '学校', '企业旧址', '墓地', '其他遗迹', '其他']);
});

router.post('/locations', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.name) return res.status(400).json({ error: '地点名称不能为空' });
  const r = db.prepare('INSERT INTO locations(family_id,name,category,address,lat,lng,description,icon,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?)')
    .run(d.name, d.category || '其他', d.address || null, d.lat ?? null, d.lng ?? null, d.description || null, d.icon || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/locations/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['name', 'category', 'address', 'lat', 'lng', 'description', 'icon'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE locations SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/locations/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM locations WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 迁徙记录 ----------------
router.get('/migrations', (req, res) => {
  const rows = db.prepare(`SELECT m.*, fl.name AS from_name, tl.name AS to_name,
    (SELECT GROUP_CONCAT(pp.name,'、') FROM entity_links l JOIN persons pp ON pp.id=l.to_id WHERE l.from_type='migration' AND l.from_id=m.id) persons_text
    FROM migration_records m
    LEFT JOIN locations fl ON fl.id=m.from_location_id
    LEFT JOIN locations tl ON tl.id=m.to_location_id
    WHERE m.status='approved' ORDER BY m.migrate_year IS NULL, m.migrate_year`).all();
  res.json({ items: rows });
});
router.post('/migrations', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.from_place && !d.to_place) return res.status(400).json({ error: '出发地或目的地不能为空' });
  const r = db.prepare('INSERT INTO migration_records(family_id,title,from_place,from_location_id,to_place,to_location_id,migrate_date,migrate_year,reason,background,description,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(d.title || `${d.from_place || '?'} → ${d.to_place || '?'}`, d.from_place || null, d.from_location_id || null,
      d.to_place || null, d.to_location_id || null, d.migrate_date || null,
      d.migrate_year != null ? Number(d.migrate_year) : (d.migrate_date ? Number(String(d.migrate_date).slice(0, 4)) : null),
      d.reason || null, d.background || null, d.description || null, 'approved', req.user.id, req.user.id);
  if (Array.isArray(d.person_ids) && d.person_ids.length) {
    const ins = db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role) VALUES(\'migration\',?,?,\'person\',?)');
    for (const pid of d.person_ids) ins.run(r.lastInsertRowid, Number(pid), Number(pid));
  }
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/migrations/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'from_place', 'from_location_id', 'to_place', 'to_location_id', 'migrate_date', 'migrate_year', 'reason', 'background', 'description'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE migration_records SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  if (Array.isArray(d.person_ids)) {
    db.prepare("DELETE FROM entity_links WHERE from_type='migration' AND from_id=? AND to_type='person'").run(Number(req.params.id));
    const ins = db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role) VALUES(\'migration\',?,?,\'person\',?)');
    for (const pid of d.person_ids) ins.run(Number(req.params.id), Number(pid), Number(pid));
  }
  res.json({ ok: true });
});
router.delete('/migrations/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM migration_records WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 故居 ----------------
router.get('/houses', (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM family_houses WHERE status=\'approved\' ORDER BY id').all() });
});
router.post('/houses', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.name) return res.status(400).json({ error: '名称不能为空' });
  const r = db.prepare('INSERT INTO family_houses(family_id,name,address,lat,lng,built_time,abandoned_time,history,residents,photo,note,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(d.name, d.address || null, d.lat ?? null, d.lng ?? null, d.built_time || null, d.abandoned_time || null, d.history || null, d.residents || null, d.photo || null, d.note || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/houses/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['name', 'address', 'lat', 'lng', 'built_time', 'abandoned_time', 'history', 'residents', 'photo', 'note'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE family_houses SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/houses/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM family_houses WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 宗祠/遗迹 ----------------
router.get('/sites', (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM heritage_sites WHERE status=\'approved\' ORDER BY id').all() });
});
router.post('/sites', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.name) return res.status(400).json({ error: '名称不能为空' });
  const r = db.prepare('INSERT INTO heritage_sites(family_id,name,category,address,lat,lng,era,description,photo,note,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(d.name, d.category || '其他遗迹', d.address || null, d.lat ?? null, d.lng ?? null, d.era || null, d.description || null, d.photo || null, d.note || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/sites/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['name', 'category', 'address', 'lat', 'lng', 'era', 'description', 'photo', 'note'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE heritage_sites SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/sites/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM heritage_sites WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
