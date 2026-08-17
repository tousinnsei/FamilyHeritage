'use strict';
const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const config = require('../config');
const router = express.Router();

// ---------------- 通用文件上传 ----------------
function makeStorage(subdir) {
  const dir = path.join(config.STORAGE_DIR, subdir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (req, file, cb) => {
        const ext = (path.extname(file.originalname) || '').toLowerCase().slice(0, 12);
        cb(null, `${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`);
      }
    }),
    limits: { fileSize: 100 * 1024 * 1024 }
  });
}

const uploads = {
  image: makeStorage('images'),
  portrait: makeStorage('portraits'),
  document: makeStorage('documents'),
  video: makeStorage('videos'),
  audio: makeStorage('audios'),
  grave: makeStorage('graves'),
  generated: makeStorage('generated')
};

router.post('/upload', requireRole(1), (req, res) => {
  const kind = req.body.kind || 'image';
  const up = uploads[kind] || uploads.image;
  up.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || '上传失败' });
    if (!req.file) return res.status(400).json({ error: '未选择文件' });
    const rel = path.relative(config.STORAGE_DIR, req.file.path).replace(/\\/g, '/');
    res.json({ path: `/uploads/${rel}` });
  });
});

// ---------------- 照片 ----------------
router.get('/photos', (req, res) => {
  const { keyword, person_id, page = 1, limit = 60 } = req.query;
  let where = "p.status='approved'";
  const params = [];
  if (keyword) { where += ' AND (p.title LIKE ? OR p.description LIKE ?)'; const k = `%${keyword}%`; params.push(k, k); }
  if (person_id) {
    where += ` AND p.id IN (SELECT l.to_id FROM entity_links l WHERE l.from_type='photo' AND l.to_type='person' AND l.to_id=?)`;
    params.push(Number(person_id));
  }
  const total = db.prepare(`SELECT COUNT(*) c FROM photos p WHERE ${where}`).get(...params).c;
  const rows = db.prepare(`SELECT p.*, (SELECT GROUP_CONCAT(pp.name,'、') FROM entity_links l JOIN persons pp ON pp.id=l.to_id WHERE l.from_type='photo' AND l.from_id=p.id) persons_text
    FROM photos p WHERE ${where} ORDER BY p.date IS NULL, p.date DESC, p.id DESC LIMIT ? OFFSET ?`).all(...params, Number(limit), (Number(page) - 1) * Number(limit));
  res.json({ total, page: Number(page), items: rows });
});

router.get('/photos/:id', (req, res) => {
  const p = db.prepare('SELECT * FROM photos WHERE id=?').get(Number(req.params.id));
  if (!p) return res.status(404).json({ error: '照片不存在' });
  const persons = db.prepare(`SELECT pp.id, pp.name, pp.portrait FROM entity_links l JOIN persons pp ON pp.id=l.to_id WHERE l.from_type='photo' AND l.from_id=?`).all(p.id);
  res.json({ ...p, persons });
});

router.post('/photos', requireRole(1), (req, res) => {
  const d = req.body || {};
  if (!d.file_path) return res.status(400).json({ error: '照片文件不能为空' });
  const r = db.prepare('INSERT INTO photos(family_id,title,file_path,date,place,photographer,description,source,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?)')
    .run(d.title || '未命名照片', d.file_path, d.date || null, d.place || null, d.photographer || null, d.description || null, d.source || null, 'approved', req.user.id, req.user.id);
  if (Array.isArray(d.person_ids) && d.person_ids.length) {
    const ins = db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role) VALUES(\'photo\',?,?,\'person\',?)');
    for (const pid of d.person_ids) ins.run(r.lastInsertRowid, pid, pid);
  }
  logContribution({ user: req.user, action: '添加', entity_type: 'photo', entity_id: r.lastInsertRowid, detail: `上传照片「${d.title || ''}」` });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/photos/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'date', 'place', 'photographer', 'description', 'source'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE photos SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});

router.delete('/photos/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM photos WHERE id=?').run(Number(req.params.id));
  db.prepare('DELETE FROM entity_links WHERE from_type=\'photo\' AND from_id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// 解除照片与某个人物的关联（不删除照片本身）
router.delete('/photos/:id/persons/:personId', requireRole(2), (req, res) => {
  db.prepare("DELETE FROM entity_links WHERE from_type='photo' AND from_id=? AND to_type='person' AND to_id=?")
    .run(Number(req.params.id), Number(req.params.personId));
  res.json({ ok: true });
});

// ---------------- 文献 ----------------
router.get('/documents', (req, res) => {
  const { keyword, doc_type } = req.query;
  const where = ["d.status='approved'"];
  const params = [];
  if (keyword) { where.push('(d.title LIKE ? OR d.description LIKE ?)'); const k = `%${keyword}%`; params.push(k, k); }
  if (doc_type) { where.push('d.doc_type=?'); params.push(doc_type); }
  const rows = db.prepare(`SELECT d.*, (SELECT GROUP_CONCAT(pp.name,'、') FROM entity_links l JOIN persons pp ON pp.id=l.to_id WHERE l.from_type='document' AND l.from_id=d.id) persons_text
    FROM documents d WHERE ${where.join(' AND ')} ORDER BY d.id DESC`).all(...params);
  res.json({ items: rows });
});

router.post('/documents', requireRole(1), (req, res) => {
  const d = req.body || {};
  if (!d.title) return res.status(400).json({ error: '文献标题不能为空' });
  const r = db.prepare('INSERT INTO documents(family_id,title,doc_type,doc_date,author,file_path,description,source,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?)')
    .run(d.title, d.doc_type || '其他', d.doc_date || null, d.author || null, d.file_path || null, d.description || null, d.source || null, 'approved', req.user.id, req.user.id);
  logContribution({ user: req.user, action: '添加', entity_type: 'document', entity_id: r.lastInsertRowid, detail: `新增文献「${d.title}」` });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/documents/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const allowed = ['title', 'doc_type', 'doc_date', 'author', 'file_path', 'description', 'source'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) db.prepare(`UPDATE documents SET ${sets.join(',')},updated_at=datetime('now','localtime') WHERE id=?`).run(...vals, Number(req.params.id));
  res.json({ ok: true });
});

router.delete('/documents/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM documents WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 视频 / 音频 ----------------
router.get('/videos', (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM videos WHERE status=\'approved\' ORDER BY id DESC').all() });
});
router.post('/videos', requireRole(1), (req, res) => {
  const d = req.body || {};
  if (!d.title) return res.status(400).json({ error: '标题不能为空' });
  const r = db.prepare('INSERT INTO videos(family_id,title,file_path,cover,date,place,duration,description,source,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?,?)')
    .run(d.title, d.file_path || null, d.cover || null, d.date || null, d.place || null, d.duration || null, d.description || null, d.source || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.delete('/videos/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM videos WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

router.get('/audios', (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM audios WHERE status=\'approved\' ORDER BY id DESC').all() });
});
router.post('/audios', requireRole(1), (req, res) => {
  const d = req.body || {};
  if (!d.title) return res.status(400).json({ error: '标题不能为空' });
  const r = db.prepare('INSERT INTO audios(family_id,title,file_path,date,place,duration,description,source,status,created_by,updated_by) VALUES(1,?,?,?,?,?,?,?,?,?,?)')
    .run(d.title, d.file_path || null, d.date || null, d.place || null, d.duration || null, d.description || null, d.source || null, 'approved', req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.delete('/audios/:id', requireRole(3), (req, res) => {
  db.prepare('DELETE FROM audios WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
