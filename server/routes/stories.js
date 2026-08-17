'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const router = express.Router();

// ---------------- 家族故事 ----------------
router.get('/stories', (req, res) => {
  const rows = db.prepare(`SELECT s.*, (SELECT GROUP_CONCAT(pp.name,'、') FROM entity_links l JOIN persons pp ON pp.id=l.to_id WHERE l.from_type='story' AND l.from_id=s.id) persons_text
    FROM stories s WHERE s.status='approved' ORDER BY s.story_date IS NULL, s.story_date DESC, s.id DESC`).all();
  res.json({ items: rows });
});

router.get('/stories/:id', (req, res) => {
  const s = db.prepare('SELECT * FROM stories WHERE id=?').get(Number(req.params.id));
  if (!s) return res.status(404).json({ error: '故事不存在' });
  const persons = db.prepare(`SELECT pp.id, pp.name, pp.portrait FROM entity_links l JOIN persons pp ON pp.id=l.to_id WHERE l.from_type='story' AND l.from_id=?`).all(s.id);
  res.json({ ...s, persons });
});

router.post('/stories', requireRole(1), (req, res) => {
  const d = req.body || {};
  if (!d.title) return res.status(400).json({ error: '标题不能为空' });
  const r = db.prepare('INSERT INTO stories(family_id,title,content,author,story_date,photos,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?)')
    .run(d.title, d.content || null, d.author || (req.user && req.user.display_name), d.story_date || null, d.photos || null, 'approved', req.user.id, req.user.id);
  if (Array.isArray(d.person_ids) && d.person_ids.length) {
    const ins = db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role) VALUES(\'story\',?,?,\'person\',?)');
    for (const pid of d.person_ids) ins.run(r.lastInsertRowid, Number(pid), Number(pid));
  }
  logContribution({ user: req.user, action: '添加', entity_type: 'story', entity_id: r.lastInsertRowid, detail: `新增故事「${d.title}」` });
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/stories/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'content', 'author', 'story_date', 'photos'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE stories SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  if (Array.isArray(d.person_ids)) {
    db.prepare("DELETE FROM entity_links WHERE from_type='story' AND from_id=? AND to_type='person'").run(Number(req.params.id));
    const ins = db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role) VALUES(\'story\',?,?,\'person\',?)');
    for (const pid of d.person_ids) ins.run(Number(req.params.id), Number(pid), Number(pid));
  }
  res.json({ ok: true });
});
router.delete('/stories/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM stories WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 口述历史 ----------------
router.get('/oral-histories', (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM oral_histories WHERE status=\'approved\' ORDER BY id DESC').all() });
});
router.post('/oral-histories', requireRole(1), (req, res) => {
  const d = req.body || {};
  if (!d.title) return res.status(400).json({ error: '标题不能为空' });
  const r = db.prepare('INSERT INTO oral_histories(family_id,title,narrator_name,interviewer,oral_date,location,audio_path,video_path,transcript,summary,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(d.title, d.narrator_name || null, d.interviewer || null, d.oral_date || null, d.location || null, d.audio_path || null, d.video_path || null, d.transcript || null, d.summary || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/oral-histories/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'narrator_name', 'interviewer', 'oral_date', 'location', 'audio_path', 'video_path', 'transcript', 'summary'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE oral_histories SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/oral-histories/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM oral_histories WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 珍贵物品 ----------------
router.get('/objects', (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM family_objects WHERE status=\'approved\' ORDER BY id').all() });
});
router.post('/objects', requireRole(1), (req, res) => {
  const d = req.body || {};
  if (!d.name) return res.status(400).json({ error: '物品名称不能为空' });
  const r = db.prepare('INSERT INTO family_objects(family_id,name,category,holder,original_owner,era,history,photos,story,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?,?)')
    .run(d.name, d.category || '其他', d.holder || null, d.original_owner || null, d.era || null, d.history || null, d.photos || null, d.story || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/objects/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['name', 'category', 'holder', 'original_owner', 'era', 'history', 'photos', 'story'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE family_objects SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/objects/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM family_objects WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 家训 / 家规 / 文化 ----------------
router.get('/rules', (req, res) => {
  const rows = db.prepare('SELECT * FROM family_rules WHERE status=\'approved\' ORDER BY sort_order, id').all();
  const grouped = {};
  for (const r of rows) { (grouped[r.category] = grouped[r.category] || []).push(r); }
  res.json({ items: rows, grouped });
});
router.post('/rules', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.content) return res.status(400).json({ error: '内容不能为空' });
  const r = db.prepare('INSERT INTO family_rules(family_id,category,title,content,source,sort_order,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?)')
    .run(d.category || '家训', d.title || null, d.content, d.source || null, d.sort_order ?? 0, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.delete('/rules/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM family_rules WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 家族传统 ----------------
router.get('/traditions', (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM family_traditions WHERE status=\'approved\' ORDER BY id').all() });
});
router.post('/traditions', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.name) return res.status(400).json({ error: '名称不能为空' });
  const r = db.prepare('INSERT INTO family_traditions(family_id,name,category,content,origin,photo,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?)')
    .run(d.name, d.category || '传统', d.content || null, d.origin || null, d.photo || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.delete('/traditions/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM family_traditions WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
