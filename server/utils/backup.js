'use strict';
/**
 * 数据备份：将 data/family.db 复制到 backup/，文件名带时间戳。
 * 用法：npm run backup          （手动备份）
 *       npm run backup:auto     （自动备份，保留最近 N 份）
 */
const fs = require('fs');
const path = require('path');
const config = require('../config');

if (!fs.existsSync(config.BACKUP_DIR)) fs.mkdirSync(config.BACKUP_DIR, { recursive: true });

const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
const dest = path.join(config.BACKUP_DIR, `family-${stamp}.db`);

// SQLite WAL 模式下使用 sqlite3 的 backup API 最稳妥；此处做一致性复制：
// 先 checkpoint，再复制主文件与附属文件。
const Database = require('better-sqlite3');
const tmp = new Database(config.DB_PATH, { readonly: true });
tmp.pragma('wal_checkpoint(TRUNCATE)');
tmp.close();

fs.copyFileSync(config.DB_PATH, dest);
for (const suffix of ['-wal', '-shm']) {
  const p = config.DB_PATH + suffix;
  if (fs.existsSync(p)) fs.copyFileSync(p, dest + suffix);
}

// 自动备份：仅保留最近 30 份
if (process.argv.includes('--auto')) {
  const files = fs.readdirSync(config.BACKUP_DIR).filter((f) => f.endsWith('.db')).sort();
  while (files.length > 30) {
    const f = files.shift();
    fs.rmSync(path.join(config.BACKUP_DIR, f), { force: true });
    fs.rmSync(path.join(config.BACKUP_DIR, f + '-wal'), { force: true });
    fs.rmSync(path.join(config.BACKUP_DIR, f + '-shm'), { force: true });
  }
}

console.log(`[backup] 已备份到: ${dest}`);
