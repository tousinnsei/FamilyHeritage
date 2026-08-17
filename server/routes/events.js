'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const router = express.Router();

const EVENT_TYPES = ['出生', '婚姻', '死亡', '迁徙', '创业', '建房', '建祠', '教育', '工作', '战争', '灾害', '家族聚会', '家族分支', '其他'];

router.get('/types', (req, res) => res.json(EVENT_TYPES));

// ---------------- 家族事件 ----------------
router.get('/', (req, res) => {
  const { type, year_from, year_to, keyword, era_id, page = 1, limit = 200 } = req.query;
  const where = ["e.status='approved'"];
  const params = [];
  if (type) { where.push('e.event_type=?'); params.push(type); }
  if (year_from) { where.push('e.event_year>=?'); params.push(Number(year_from)); }
  if (year_to) { where.push('e.event_year<=?'); params.push(Number(year_to)); }
  if (era_id) { where.push('e.era_id=?'); params.push(Number(era_id)); }
  if (keyword) { where.push('(e.title LIKE ? OR e.description LIKE ? OR e.event_place LIKE ?)'); const k = `%${keyword}%`; params.push(k, k, k); }
  const total = db.prepare(`SELECT COUNT(*) c FROM family_events e WHERE ${where.join(' AND ')}`).get(...params).c;
  const rows = db.prepare(`
    SELECT e.*, l.name AS location_name, er.title AS era_name, s.name AS source_name
    FROM family_events e
    LEFT JOIN locations l ON l.id=e.location_id
    LEFT JOIN eras er ON er.id=e.era_id
    LEFT JOIN data_sources s ON s.id=e.source_id
    WHERE ${where.join(' AND ')} ORDER BY e.event_year IS NULL, e.event_year, e.id DESC
    LIMIT ? OFFSET ?`).all(...params, Number(limit), (Number(page) - 1) * Number(limit));
  res.json({ total, page: Number(page), items: rows });
});

router.get('/timeline', (req, res) => {
  const rows = db.prepare(`SELECT e.*, l.name AS location_name, er.title AS era_name FROM family_events e
    LEFT JOIN locations l ON l.id=e.location_id
    LEFT JOIN eras er ON er.id=e.era_id
    WHERE e.status='approved' ORDER BY e.event_year IS NULL, e.event_year, e.id`).all();
  res.json({ items: rows });
});

router.get('/:id', (req, res) => {
  const e = db.prepare(`SELECT e.*, l.name AS location_name, er.title AS era_name FROM family_events e
    LEFT JOIN locations l ON l.id=e.location_id LEFT JOIN eras er ON er.id=e.era_id WHERE e.id=?`).get(Number(req.params.id));
  if (!e) return res.status(404).json({ error: '事件不存在' });
  const persons = db.prepare(`SELECT p.id, p.name, p.portrait FROM entity_links l JOIN persons p ON p.id=l.to_id
    WHERE l.from_type='event' AND l.from_id=?`).all(e.id);
  const photos = db.prepare(`SELECT f.id, f.file_path, f.title FROM entity_links l JOIN photos f ON f.id=l.to_id
    WHERE l.from_type='event' AND l.from_id=?`).all(e.id);
  res.json({ ...e, persons, photos });
});

router.post('/', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.title) return res.status(400).json({ error: '事件名称不能为空' });
  const r = db.prepare(`INSERT INTO family_events(family_id,title,event_date,event_year,event_date_note,event_place,location_id,event_type,era_id,description,source_id,credibility,status,created_by,updated_by)
    VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    d.title, d.event_date || null,
    d.event_year != null ? Number(d.event_year) : (d.event_date ? Number(String(d.event_date).slice(0, 4)) : null),
    d.event_date_note || null, d.event_place || null, d.location_id || null,
    d.event_type || '其他', d.era_id || null, d.description || null,
    d.source_id || null, d.credibility || '待确认', 'approved', req.user.id, req.user.id);
  if (Array.isArray(d.person_ids) && d.person_ids.length) {
    const ins = db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role) VALUES(\'event\',?,?,\'person\',?)');
    for (const pid of d.person_ids) ins.run(r.lastInsertRowid, pid, pid);
  }
  logContribution({ user: req.user, action: '添加', entity_type: 'event', entity_id: r.lastInsertRowid, detail: `新增事件「${d.title}」` });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'event_date', 'event_year', 'event_date_note', 'event_place', 'location_id', 'event_type', 'era_id', 'description', 'source_id', 'credibility', 'status'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (d.event_year === undefined && d.event_date !== undefined) { sets.push('event_year=?'); vals.push(String(d.event_date).slice(0, 4)); }
  if (sets.length) db.prepare(`UPDATE family_events SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  if (Array.isArray(d.person_ids)) {
    db.prepare("DELETE FROM entity_links WHERE from_type='event' AND from_id=? AND to_type='person'").run(Number(req.params.id));
    const ins = db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role) VALUES(\'event\',?,?,\'person\',?)');
    for (const pid of d.person_ids) ins.run(Number(req.params.id), Number(pid), Number(pid));
  }
  res.json({ ok: true });
});

router.delete('/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM family_events WHERE id=?').run(Number(req.params.id));
  db.prepare('DELETE FROM entity_links WHERE from_type=\'event\' AND from_id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 家族时代 ----------------
router.get('/eras/list', (req, res) => {
  res.json(db.prepare('SELECT * FROM eras ORDER BY start_year IS NULL, start_year').all());
});
router.post('/eras', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.title) return res.status(400).json({ error: '标题不能为空' });
  const r = db.prepare('INSERT INTO eras(family_id,title,start_year,end_year,description,photo,sort_order,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?)')
    .run(d.title, d.start_year || null, d.end_year || null, d.description || null, d.photo || null, d.sort_order ?? 0, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/eras/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'start_year', 'end_year', 'description', 'photo', 'sort_order'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE eras SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/eras/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM eras WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
