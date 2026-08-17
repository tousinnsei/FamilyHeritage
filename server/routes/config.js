'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logRevision, logContribution } = require('../utils/helpers');
const router = express.Router();

function familyRow() {
  return db.prepare('SELECT * FROM families WHERE id=1').get();
}

function siteSettings() {
  const rows = db.prepare('SELECT key,value FROM settings').all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

// 公开配置（首页展示）
router.get('/', (req, res) => {
  res.json({ family: familyRow(), settings: siteSettings() });
});

// 更新家族信息（系统管理员/家族管理员）
router.put('/', requireRole(3), (req, res) => {
  const oldRow = familyRow();
  const fields = ['name', 'surname', 'slogan', 'intro', 'founder_name', 'founder_year', 'home_photo', 'theme_color'];
  const data = req.body || {};
  const sets = [];
  const vals = [];
  for (const f of fields) {
    if (data[f] !== undefined) { sets.push(`${f}=?`); vals.push(data[f]); }
  }
  if (data.siteName !== undefined) { db.prepare('INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)').run('site_name', data.siteName); }
  if (sets.length) {
    vals.push(1);
    db.prepare(`UPDATE families SET ${sets.join(',')}, updated_at=datetime('now','localtime') WHERE id=1`).run(...vals);
    const newRow = familyRow();
    diffAndLogSafe(oldRow, newRow, req.user);
    logContribution({ user: req.user, action: '修改', entity_type: 'family', entity_id: 1, detail: '更新家族信息' });
  }
  res.json({ family: familyRow(), settings: siteSettings() });
});

function diffAndLogSafe(oldRow, newRow, user) {
  if (!oldRow || !newRow) return;
  for (const k of Object.keys(newRow)) {
    if (String(oldRow[k] ?? '') !== String(newRow[k] ?? '')) {
      logRevision({ entity_type: 'family', entity_id: 1, field_name: k, old_value: oldRow[k], new_value: newRow[k], user });
    }
  }
}

module.exports = router;
