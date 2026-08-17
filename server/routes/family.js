'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution, userRank, canSeePerson, sanitizePerson } = require('../utils/helpers');
const router = express.Router();

// ---------------- 字辈诗 ----------------
router.get('/poems', (req, res) => {
  res.json(db.prepare('SELECT * FROM generation_poems ORDER BY id').all());
});
router.post('/poems', requireRole(3), (req, res) => {
  const { name, content, explanation, source } = req.body || {};
  if (!name || !content) return res.status(400).json({ error: '名称与内容不能为空' });
  const r = db.prepare('INSERT INTO generation_poems(family_id,name,content,explanation,source,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?)')
    .run(name, content, explanation || null, source || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/poems/:id', requireRole(3), (req, res) => {
  const d = req.body || {};
  const allowed = ['name', 'content', 'explanation', 'source'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE generation_poems SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/poems/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM generation_poems WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 世代/字辈 ----------------
router.get('/generations', (req, res) => {
  const gens = db.prepare('SELECT g.*, gp.name AS poem_name FROM generations g LEFT JOIN generation_poems gp ON gp.id=g.poem_id ORDER BY g.no').all();
  const counts = db.prepare(`SELECT generation_no AS no, COUNT(*) c FROM persons WHERE status='approved' AND is_deceased=0 GROUP BY generation_no`).all();
  const all = db.prepare(`SELECT generation_no AS no, COUNT(*) c FROM persons WHERE status='approved' GROUP BY generation_no`).all();
  const countMap = {}; const allMap = {};
  for (const c of counts) countMap[c.no] = c.c;
  for (const c of all) allMap[c.no] = c.c;
  const out = gens.map((g) => ({ ...g, person_count: allMap[g.no] || 0, alive_count: countMap[g.no] || 0 }));
  res.json({ items: out });
});

// 某字辈/世代下的人物
router.get('/generations/:id/persons', (req, res) => {
  const g = db.prepare('SELECT * FROM generations WHERE id=?').get(Number(req.params.id));
  if (!g) return res.status(404).json({ error: '世代不存在' });
  const rows = db.prepare(`SELECT p.*, b.name AS branch_name FROM persons p LEFT JOIN branches b ON b.id=p.branch_id
    WHERE p.generation_no=? AND p.status='approved' ORDER BY p.sibling_order IS NULL, p.sibling_order, p.id`).all(g.no);
  const items = rows.filter((p) => canSeePerson(p, req.user)).map((p) => sanitizePerson(p, req.user));
  res.json({ generation: g, persons: items });
});

router.post('/generations', requireRole(3), (req, res) => {
  const { no, label, char, char_explanation, char_source, poem_id, note } = req.body || {};
  if (!no) return res.status(400).json({ error: '世代编号不能为空' });
  const exists = db.prepare('SELECT id FROM generations WHERE no=?').get(Number(no));
  if (exists) return res.status(400).json({ error: '该世代已存在' });
  const r = db.prepare('INSERT INTO generations(family_id,no,label,char,char_explanation,char_source,poem_id,note,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?)')
    .run(Number(no), label || `第${no}世`, char || null, char_explanation || null, char_source || null, poem_id || null, note || null, req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/generations/:id', requireRole(3), (req, res) => {
  const d = req.body || {};
  const allowed = ['label', 'char', 'char_explanation', 'char_source', 'poem_id', 'note'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE generations SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/generations/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM generations WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 房支 ----------------
router.get('/branches', (req, res) => {
  const rows = db.prepare('SELECT b.*, a.name AS ancestor_name FROM branches b LEFT JOIN persons a ON a.id=b.ancestor_person_id ORDER BY b.sort_order, b.id').all();
  const counts = db.prepare('SELECT branch_id, COUNT(*) c FROM persons WHERE status=\'approved\' GROUP BY branch_id').all();
  const map = {};
  for (const c of counts) map[c.branch_id] = c.c;
  res.json({ items: rows.map((b) => ({ ...b, person_count: map[b.id] || 0 })) });
});

router.get('/branches/:id/persons', (req, res) => {
  const b = db.prepare('SELECT * FROM branches WHERE id=?').get(Number(req.params.id));
  if (!b) return res.status(404).json({ error: '房支不存在' });
  const rows = db.prepare(`SELECT p.*, g.label AS gen_label FROM persons p LEFT JOIN generations g ON g.id=p.generation_id
    WHERE p.branch_id=? AND p.status='approved' ORDER BY p.generation_no IS NULL, p.generation_no, p.sibling_order IS NULL, p.sibling_order`).all(b.id);
  const items = rows.filter((p) => canSeePerson(p, req.user)).map((p) => sanitizePerson(p, req.user));
  res.json({ branch: b, persons: items });
});

router.post('/branches', requireRole(3), (req, res) => {
  const { name, code, ancestor_person_id, description, formed_time, history, famous_persons, sort_order } = req.body || {};
  if (!name) return res.status(400).json({ error: '房支名称不能为空' });
  const exists = db.prepare('SELECT id FROM branches WHERE name=?').get(name);
  if (exists) return res.status(400).json({ error: '房支已存在' });
  const r = db.prepare('INSERT INTO branches(family_id,name,code,ancestor_person_id,description,formed_time,history,famous_persons,sort_order,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?)')
    .run(name, code || null, ancestor_person_id || null, description || null, formed_time || null, history || null, famous_persons || null, sort_order ?? 0, req.user.id, req.user.id);
  logContribution({ user: req.user, action: '添加', entity_type: 'branch', entity_id: r.lastInsertRowid, detail: `新增房支「${name}」` });
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/branches/:id', requireRole(3), (req, res) => {
  const d = req.body || {};
  const allowed = ['name', 'code', 'ancestor_person_id', 'description', 'formed_time', 'history', 'famous_persons', 'sort_order'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE branches SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});
router.delete('/branches/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM branches WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
