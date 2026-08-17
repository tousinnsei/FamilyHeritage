'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

const publicUser = (u) => ({
  id: u.id, username: u.username, display_name: u.display_name,
  role_code: u.role_code, email: u.email, phone: u.phone,
  is_family_member: ['family_member', 'editor', 'family_admin', 'super_admin'].includes(u.role_code),
  is_contributor: u.role_code === 'editor' || u.role_code === 'family_admin' || u.role_code === 'super_admin'
});

// 当前用户资料
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  if (!user) return res.status(401).json({ error: '用户不存在' });
  res.json({ user: publicUser(user) });
});

// 我的贡献记录
router.get('/me/contributions', requireAuth, (req, res) => {
  const items = db.prepare('SELECT * FROM contributions WHERE user_id=? ORDER BY id DESC LIMIT 200').all(req.user.id);
  res.json({ items });
});

module.exports = router;
