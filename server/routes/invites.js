'use strict';
const express = require('express');
const crypto = require('crypto');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const router = express.Router();

// ---------------- 邀请码 ----------------
router.post('/invites/generate', requireRole(3), (req, res) => {
  const { count = 1 } = req.body || {};
  const n = Math.max(1, Math.min(50, Number(count) || 1));
  const stmt = db.prepare('INSERT INTO invites(code,status,created_by) VALUES(?,?,?)');
  const codes = [];
  for (let i = 0; i < n; i++) {
    const code = 'FH-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    stmt.run(code, 'unused', req.user.id);
    codes.push(code);
  }
  logContribution({ user: req.user, action: '生成', entity_type: 'invite', entity_id: null, detail: `生成邀请码 ${n} 个` });
  res.status(201).json({ code: codes[0], codes });
});

router.get('/invites', requireRole(3), (req, res) => {
  const items = db.prepare('SELECT * FROM invites ORDER BY id DESC LIMIT 200').all();
  res.json({ items });
});

// 校验邀请码（供注册使用）
router.post('/invites/validate', (req, res) => {
  const { code } = req.body || {};
  if (!code) return res.status(400).json({ error: '请输入邀请码' });
  const row = db.prepare('SELECT * FROM invites WHERE code=?').get(String(code).trim());
  if (!row) return res.status(400).json({ error: '邀请码无效' });
  if (row.status !== 'unused') return res.status(400).json({ error: '邀请码已被使用' });
  res.json({ ok: true, code: row.code });
});

// 使用邀请码（注册时调用）
router.post('/invites/use', requireRole(0), (req, res) => {
  const { code } = req.body || {};
  if (!code) return res.status(400).json({ error: '请输入邀请码' });
  const row = db.prepare('SELECT * FROM invites WHERE code=?').get(String(code).trim());
  if (!row) return res.status(400).json({ error: '邀请码无效' });
  if (row.status !== 'unused') return res.status(400).json({ error: '邀请码已被使用' });
  db.prepare('UPDATE invites SET status=?,used_by=?,used_at=datetime(\'now\',\'localtime\') WHERE id=?').run('used', req.user.id, row.id);
  res.json({ ok: true });
});

module.exports = router;
