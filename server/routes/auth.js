'use strict';
const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db/connection');
const { requireAuth, signToken } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const router = express.Router();

const publicUser = (u) => ({
  id: u.id, username: u.username, display_name: u.display_name,
  role_code: u.role_code, email: u.email, phone: u.phone
});

// 登录
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: '请输入用户名和密码' });
  const user = db.prepare('SELECT * FROM users WHERE username=?').get(username.trim());
  if (!user || user.status !== 'active') return res.status(401).json({ error: '用户名或密码错误' });
  if (!bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ error: '用户名或密码错误' });
  db.prepare('UPDATE users SET last_login=datetime(\'now\',\'localtime\') WHERE id=?').run(user.id);
  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
});

// 当前用户
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  if (!user) return res.status(401).json({ error: '用户不存在' });
  res.json({ user: publicUser(user) });
});

// 家族成员自助注册（需审核，先直接开通 family_member 便于演示；生产环境可改为待激活）
router.post('/register', (req, res) => {
  const { username, password, display_name, email } = req.body || {};
  if (!username || !password || !display_name) return res.status(400).json({ error: '请填写完整注册信息' });
  if (password.length < 6) return res.status(400).json({ error: '密码至少 6 位' });
  const exists = db.prepare('SELECT id FROM users WHERE username=?').get(username.trim());
  if (exists) return res.status(400).json({ error: '用户名已存在' });
  const hash = bcrypt.hashSync(password, 10);
  const r = db.prepare('INSERT INTO users(username,password_hash,display_name,role_code,email) VALUES(?,?,?,?,?)')
    .run(username.trim(), hash, display_name.trim(), 'family_member', email || null);
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(r.lastInsertRowid);
  logContribution({ user, action: '注册', entity_type: 'user', entity_id: user.id, detail: '新家族成员注册' });
  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
});

// 修改密码
router.put('/password', requireAuth, (req, res) => {
  const { old_password, new_password } = req.body || {};
  if (!new_password || new_password.length < 6) return res.status(400).json({ error: '新密码至少 6 位' });
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  if (!bcrypt.compareSync(old_password || '', user.password_hash)) return res.status(400).json({ error: '原密码错误' });
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(new_password, 10), user.id);
  res.json({ ok: true });
});

module.exports = router;
