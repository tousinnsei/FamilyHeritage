'use strict';
const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const router = express.Router();

// ---------------- Dashboard ----------------
router.get('/dashboard', requireRole(2), (req, res) => {
  const count = (sql, ...p) => db.prepare(sql).get(...p).c;
  const overview = {
    persons: count("SELECT COUNT(*) c FROM persons WHERE status='approved'"),
    persons_pending: count("SELECT COUNT(*) c FROM persons WHERE status!='approved'"),
    relationships: count("SELECT COUNT(*) c FROM person_relationships WHERE status='approved'"),
    events: count("SELECT COUNT(*) c FROM family_events WHERE status='approved'"),
    photos: count("SELECT COUNT(*) c FROM photos WHERE status='approved'"),
    documents: count("SELECT COUNT(*) c FROM documents WHERE status='approved'"),
    cemeteries: count("SELECT COUNT(*) c FROM cemeteries WHERE status='approved'"),
    memorials: count("SELECT COUNT(*) c FROM memorials WHERE is_published=1"),
    stories: count("SELECT COUNT(*) c FROM stories WHERE status='approved'"),
    submissions_pending: count("SELECT COUNT(*) c FROM submissions WHERE status='pending'"),
    users: count('SELECT COUNT(*) c FROM users'),
    contributions_today: count("SELECT COUNT(*) c FROM contributions WHERE date(created_at)=date('now','localtime')")
  };
  const recentPersons = db.prepare("SELECT p.id,p.name,p.portrait,p.generation_no,p.generation_char,b.name AS branch_name,p.created_at,p.is_alive FROM persons p LEFT JOIN branches b ON b.id=p.branch_id ORDER BY p.created_at DESC LIMIT 8").all();
  const recentContributions = db.prepare('SELECT * FROM contributions ORDER BY id DESC LIMIT 8').all();
  const perGeneration = db.prepare('SELECT g.no,g.char,COUNT(p.id) c FROM generations g LEFT JOIN persons p ON p.generation_no=g.no GROUP BY g.id ORDER BY g.no').all();
  res.json({ overview, recentPersons, recentContributions, perGeneration });
});

// ---------------- 用户管理 ----------------
router.get('/users', requireRole(3), (req, res) => {
  const rows = db.prepare("SELECT id,username,display_name,role_code,email,phone,status,last_login,created_at FROM users ORDER BY id").all();
  const contributions = db.prepare('SELECT user_id, COUNT(*) c FROM contributions GROUP BY user_id').all();
  const cmap = {};
  for (const c of contributions) cmap[c.user_id] = c.c;
  res.json({ items: rows.map((u) => ({ ...u, contribution_count: cmap[u.id] || 0 })) });
});

router.post('/users', requireRole(3), (req, res) => {
  const { username, password, display_name, role_code, email, phone } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: '用户名与密码不能为空' });
  if (!['super_admin', 'family_admin', 'editor', 'family_member', 'guest'].includes(role_code)) return res.status(400).json({ error: '角色不正确' });
  const exists = db.prepare('SELECT id FROM users WHERE username=?').get(username.trim());
  if (exists) return res.status(400).json({ error: '用户名已存在' });
  const r = db.prepare('INSERT INTO users(username,password_hash,display_name,role_code,email,phone,created_by,updated_by) VALUES(?,?,?,?,?,?,?,?)')
    .run(username.trim(), bcrypt.hashSync(password, 10), display_name || username, role_code, email || null, phone || null, req.user.id, req.user.id);
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/users/:id', requireRole(3), (req, res) => {
  const id = Number(req.params.id);
  const d = req.body || {};
  const allowed = ['display_name', 'role_code', 'email', 'phone', 'status'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (d.password) { sets.push('password_hash=?'); vals.push(bcrypt.hashSync(d.password, 10)); }
  if (sets.length) { sets.push('updated_at=datetime(\'now\',\'localtime\')'); db.prepare(`UPDATE users SET ${sets.join(',')} WHERE id=?`).run(...vals, id); }
  res.json({ ok: true });
});

router.delete('/users/:id', requireRole(4), (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: '不能删除当前登录账号' });
  db.prepare('DELETE FROM users WHERE id=?').run(id);
  res.json({ ok: true });
});

// ---------------- 审核 ------------
router.get('/submissions', requireRole(3), (req, res) => {
  const status = req.query.status || 'pending';
  const rows = db.prepare('SELECT * FROM submissions WHERE status=? ORDER BY id DESC LIMIT 200').all(status);
  res.json({ items: rows });
});

router.put('/submissions/:id/review', requireRole(3), (req, res) => {
  const { status, review_note } = req.body || {};
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: '状态不正确' });
  const s = db.prepare('SELECT * FROM submissions WHERE id=?').get(Number(req.params.id));
  if (!s) return res.status(404).json({ error: '提交不存在' });
  db.prepare('UPDATE submissions SET status=?,review_note=?,reviewed_by=?,reviewed_at=datetime(\'now\',\'localtime\') WHERE id=?').run(status, review_note || null, req.user.id, s.id);
  res.json({ ok: true });
});

// ---------------- 修改记录 / 贡献 ----------------
router.get('/revisions', requireRole(3), (req, res) => {
  const { entity_type, entity_id, page = 1, limit = 100 } = req.query;
  const where = ['1=1']; const params = [];
  if (entity_type) { where.push('entity_type=?'); params.push(entity_type); }
  if (entity_id) { where.push('entity_id=?'); params.push(Number(entity_id)); }
  const rows = db.prepare(`SELECT * FROM data_revisions WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...params, Number(limit), (Number(page) - 1) * Number(limit));
  res.json({ items: rows });
});

router.get('/contributions', requireRole(2), (req, res) => {
  const rows = db.prepare('SELECT * FROM contributions ORDER BY id DESC LIMIT 200').all();
  const byUser = db.prepare('SELECT user_name, COUNT(*) c FROM contributions GROUP BY user_name ORDER BY c DESC').all();
  res.json({ items: rows, byUser });
});

// ---------------- 系统设置 ----------------
router.get('/settings', requireRole(3), (req, res) => {
  res.json({ items: db.prepare('SELECT * FROM settings').all() });
});
router.put('/settings', requireRole(3), (req, res) => {
  const data = req.body || {};
  const stmt = db.prepare('INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)');
  for (const [k, v] of Object.entries(data)) stmt.run(k, String(v));
  res.json({ ok: true });
});

module.exports = router;
