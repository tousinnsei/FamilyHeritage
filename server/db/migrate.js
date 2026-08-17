'use strict';
/**
 * 增量数据库迁移（幂等）：为现有数据库补充新字段/新表
 * 新装库时 schema.sql 已包含这些定义，此脚本仅用于升级旧库。
 */
const { db } = require('./connection');

function addColumn(table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
    console.log(`[migrate] ${table} + ${column}`);
  }
}

// ---- persons: 软删除 ----
addColumn('persons', 'deleted_at', 'TEXT');

// ---- persons: 生平扩展字段 ----
addColumn('persons', 'bio_detail', 'TEXT');
addColumn('persons', 'career_history', 'TEXT');
addColumn('persons', 'main_achievements', 'TEXT');
addColumn('persons', 'contributions', 'TEXT');
addColumn('persons', 'evaluation', 'TEXT');

// ---- cemeteries: 详细墓位信息 ----
addColumn('cemeteries', 'park_name', 'TEXT');
addColumn('cemeteries', 'row_no', 'TEXT');
addColumn('cemeteries', 'col_no', 'TEXT');
addColumn('cemeteries', 'grave_no', 'TEXT');
addColumn('cemeteries', 'tombstone_no', 'TEXT');
addColumn('cemeteries', 'vault_no', 'TEXT');
addColumn('cemeteries', 'diagram_path', 'TEXT');
addColumn('cemeteries', 'diagram_marker_x', 'REAL');
addColumn('cemeteries', 'diagram_marker_y', 'REAL');

// ---- 墓地安葬者（一个墓地可葬多位逝者） ----
db.exec(`CREATE TABLE IF NOT EXISTS cemetery_burials (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cemetery_id INTEGER NOT NULL,
  person_id   INTEGER NOT NULL,
  buried_date TEXT,
  note        TEXT,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE (cemetery_id, person_id),
  FOREIGN KEY (cemetery_id) REFERENCES cemeteries(id) ON DELETE CASCADE,
  FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
)`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_burial_person ON cemetery_burials(person_id)`);
console.log('[migrate] cemetery_burials ready');

// ---- 迁葬记录 ----
db.exec(`CREATE TABLE IF NOT EXISTS grave_migrations (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id       INTEGER NOT NULL DEFAULT 1,
  person_id       INTEGER NOT NULL,
  from_cemetery_id INTEGER,
  to_cemetery_id   INTEGER,
  migrate_date    TEXT,
  migrate_year    INTEGER,
  reason          TEXT,
  note            TEXT,
  status          TEXT NOT NULL DEFAULT 'approved',
  created_by      INTEGER,
  updated_by      INTEGER,
  created_at      TEXT DEFAULT (datetime('now','localtime')),
  updated_at      TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE,
  FOREIGN KEY (from_cemetery_id) REFERENCES cemeteries(id) ON DELETE SET NULL,
  FOREIGN KEY (to_cemetery_id) REFERENCES cemeteries(id) ON DELETE SET NULL
)`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_grave_mig_person ON grave_migrations(person_id)`);
console.log('[migrate] grave_migrations ready');

console.log('[migrate] 完成');
