-- ============================================================
-- 数字家族历史纪念馆 数据库 Schema
-- SQLite 3，代码结构预留迁移 PostgreSQL / MySQL 能力
-- 所有业务表包含 created_at / updated_at / created_by / updated_by
-- ============================================================

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- ---------- 系统与设置 ----------

CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT
);

-- ---------- 家族基本信息 ----------

CREATE TABLE IF NOT EXISTS families (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  name              TEXT NOT NULL DEFAULT '张氏家族',
  surname           TEXT NOT NULL DEFAULT '张',
  slogan            TEXT DEFAULT '记录过去 · 铭记先人 · 连接家族 · 传承未来',
  intro             TEXT,
  founder_name      TEXT,
  founder_year      TEXT,
  home_photo        TEXT,
  theme_color       TEXT DEFAULT '#8a5a3b',
  created_at        TEXT DEFAULT (datetime('now','localtime')),
  updated_at        TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 字辈诗 ----------

CREATE TABLE IF NOT EXISTS generation_poems (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  name        TEXT NOT NULL,          -- 字辈诗 / 排行诗 / 派字诗
  content     TEXT NOT NULL,
  explanation TEXT,
  source      TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 世代（第几世 + 对应字辈字） ----------

CREATE TABLE IF NOT EXISTS generations (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id      INTEGER NOT NULL DEFAULT 1,
  no             INTEGER NOT NULL,             -- 第几世
  label          TEXT,                          -- 始祖 / 第二代 ...
  char           TEXT,                          -- 对应字辈字
  char_explanation TEXT,
  char_source    TEXT,
  poem_id        INTEGER,
  note           TEXT,
  created_by     INTEGER,
  updated_by     INTEGER,
  created_at     TEXT DEFAULT (datetime('now','localtime')),
  updated_at     TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE (family_id, no),
  FOREIGN KEY (poem_id) REFERENCES generation_poems(id)
);
CREATE INDEX IF NOT EXISTS idx_gen_no ON generations(no);

-- ---------- 房支 ----------

CREATE TABLE IF NOT EXISTS branches (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id        INTEGER NOT NULL DEFAULT 1,
  name             TEXT NOT NULL,              -- 长房 / 二房 / 三房
  code             TEXT,
  ancestor_person_id INTEGER,
  description      TEXT,
  formed_time      TEXT,
  history          TEXT,
  famous_persons   TEXT,
  sort_order       INTEGER NOT NULL DEFAULT 0,
  created_by       INTEGER,
  updated_by       INTEGER,
  created_at       TEXT DEFAULT (datetime('now','localtime')),
  updated_at       TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE (family_id, name)
);

-- ---------- 信息来源 ----------

CREATE TABLE IF NOT EXISTS data_sources (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL UNIQUE,   -- 族谱/官方档案/家族成员口述/照片/墓碑/家书/网络资料/其他
  description TEXT,
  credibility TEXT DEFAULT '待确认'
);

-- ---------- 人物 ----------

CREATE TABLE IF NOT EXISTS persons (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id         INTEGER NOT NULL DEFAULT 1,
  deleted_at        TEXT,                -- 软删除时间（非空即已删除）
  name              TEXT NOT NULL,
  alias_name        TEXT,             -- 曾用名
  courtesy_name     TEXT,             -- 字
  art_name          TEXT,             -- 号
  gender            TEXT NOT NULL DEFAULT '男',   -- 男 / 女 / 未知
  birth_date        TEXT,             -- 出生日期
  birth_date_uncertain INTEGER NOT NULL DEFAULT 0,
  birth_place       TEXT,
  death_date        TEXT,
  death_date_uncertain INTEGER NOT NULL DEFAULT 0,
  death_place       TEXT,
  is_alive          INTEGER NOT NULL DEFAULT 1,
  identity_notes    TEXT,             -- 身份证明备注
  portrait          TEXT,             -- 头像路径
  bio               TEXT,             -- 人物简介
  bio_detail        TEXT,             -- 生平履历
  career_history    TEXT,             -- 职业经历
  main_achievements TEXT,             -- 主要成就
  contributions     TEXT,             -- 人物贡献
  evaluation        TEXT,             -- 人物评价
  generation_id     INTEGER,          -- 世代 id
  generation_no     INTEGER,          -- 第几世（冗余便于筛选）
  generation_char   TEXT,             -- 字辈字（冗余）
  branch_id         INTEGER,          -- 房支
  sibling_order     INTEGER,          -- 排行
  clan_identity     TEXT,             -- 宗族身份
  occupation        TEXT,             -- 主要职业
  occupation_category TEXT,           -- 职业分类(教师/医生/工程师/公务员/企业家/农民/科研人员/其他)
  education         TEXT,
  phone             TEXT,
  id_card           TEXT,
  address           TEXT,
  is_ancestor       INTEGER NOT NULL DEFAULT 0,   -- 是否始祖/先祖
  is_deceased       INTEGER NOT NULL DEFAULT 0,
  privacy           INTEGER NOT NULL DEFAULT 0,   -- 0公开 1家族成员 2管理员 3私密
  status            TEXT NOT NULL DEFAULT 'approved', -- approved/pending/rejected
  source_id         INTEGER,
  note              TEXT,
  created_by        INTEGER,
  updated_by        INTEGER,
  created_at        TEXT DEFAULT (datetime('now','localtime')),
  updated_at        TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (generation_id) REFERENCES generations(id),
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE INDEX IF NOT EXISTS idx_person_name ON persons(name);
CREATE INDEX IF NOT EXISTS idx_person_gen ON persons(generation_no);
CREATE INDEX IF NOT EXISTS idx_person_branch ON persons(branch_id);
CREATE INDEX IF NOT EXISTS idx_person_char ON persons(generation_char);
CREATE INDEX IF NOT EXISTS idx_person_alive ON persons(is_alive);

-- ---------- 人物关系 ----------

CREATE TABLE IF NOT EXISTS person_relationships (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id     INTEGER NOT NULL DEFAULT 1,
  person_a_id   INTEGER NOT NULL,       -- 主体
  relation_type TEXT NOT NULL,          -- father/mother/spouse/sibling/child/stepfather/stepmother/adopted/adopted_to/guardian/custom
  relation_label TEXT NOT NULL,         -- 显示标签（中文）
  person_b_id   INTEGER NOT NULL,       -- 客体
  note          TEXT,
  is_adopted    INTEGER NOT NULL DEFAULT 0,
  is_adopted_out INTEGER NOT NULL DEFAULT 0,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'approved',
  created_by    INTEGER,
  updated_by    INTEGER,
  created_at    TEXT DEFAULT (datetime('now','localtime')),
  updated_at    TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE (person_a_id, relation_type, person_b_id),
  FOREIGN KEY (person_a_id) REFERENCES persons(id) ON DELETE CASCADE,
  FOREIGN KEY (person_b_id) REFERENCES persons(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_rel_a ON person_relationships(person_a_id);
CREATE INDEX IF NOT EXISTS idx_rel_b ON person_relationships(person_b_id);

-- ---------- 家族事件 / 大事记 ----------

CREATE TABLE IF NOT EXISTS family_events (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id     INTEGER NOT NULL DEFAULT 1,
  title         TEXT NOT NULL,
  event_date    TEXT,                  -- 具体日期(可部分) 如 1988-08-09 或 1988年
  event_year    INTEGER,
  event_date_note TEXT,
  event_place   TEXT,
  location_id   INTEGER,
  event_type    TEXT NOT NULL DEFAULT '其他',
  era_id        INTEGER,               -- 所属家族时代
  description   TEXT,
  source_id     INTEGER,
  credibility   TEXT NOT NULL DEFAULT '待确认',
  status        TEXT NOT NULL DEFAULT 'approved',
  created_by    INTEGER,
  updated_by    INTEGER,
  created_at    TEXT DEFAULT (datetime('now','localtime')),
  updated_at    TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (location_id) REFERENCES locations(id),
  FOREIGN KEY (era_id) REFERENCES eras(id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE INDEX IF NOT EXISTS idx_event_year ON family_events(event_year);
CREATE INDEX IF NOT EXISTS idx_event_type ON family_events(event_type);

-- ---------- 家族时代 ----------

CREATE TABLE IF NOT EXISTS eras (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  title       TEXT NOT NULL,
  start_year  INTEGER,
  end_year    INTEGER,
  description TEXT,
  photo       TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 地点 ----------

CREATE TABLE IF NOT EXISTS locations (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  name        TEXT NOT NULL,
  category    TEXT DEFAULT '其他',    -- 祖籍/出生地/居住地/迁徙地/老宅/祠堂/学校/企业旧址/墓地/其他遗迹
  address     TEXT,
  lat         REAL,
  lng         REAL,
  description TEXT,
  icon        TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_location_cat ON locations(category);

-- ---------- 迁徙记录 ----------

CREATE TABLE IF NOT EXISTS migration_records (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id      INTEGER NOT NULL DEFAULT 1,
  title          TEXT,
  from_place     TEXT,
  from_location_id INTEGER,
  to_place       TEXT,
  to_location_id INTEGER,
  migrate_date   TEXT,
  migrate_year   INTEGER,
  reason         TEXT,
  background     TEXT,
  description    TEXT,
  status         TEXT NOT NULL DEFAULT 'approved',
  created_by     INTEGER,
  updated_by     INTEGER,
  created_at     TEXT DEFAULT (datetime('now','localtime')),
  updated_at     TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 故居 ----------

CREATE TABLE IF NOT EXISTS family_houses (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id     INTEGER NOT NULL DEFAULT 1,
  name          TEXT NOT NULL,
  address       TEXT,
  lat           REAL,
  lng           REAL,
  built_time    TEXT,
  abandoned_time TEXT,
  history       TEXT,
  residents     TEXT,
  photo         TEXT,
  note          TEXT,
  status        TEXT NOT NULL DEFAULT 'approved',
  created_by    INTEGER,
  updated_by    INTEGER,
  created_at    TEXT DEFAULT (datetime('now','localtime')),
  updated_at    TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 宗祠 / 家族遗迹 ----------

CREATE TABLE IF NOT EXISTS heritage_sites (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  name        TEXT NOT NULL,
  category    TEXT DEFAULT '其他',   -- 宗祠/老宅/老井/古树/祖坟/老店/学校/企业旧址/其他遗迹
  address     TEXT,
  lat         REAL,
  lng         REAL,
  era         TEXT,
  description TEXT,
  photo       TEXT,
  note        TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 照片 ----------

CREATE TABLE IF NOT EXISTS photos (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id    INTEGER NOT NULL DEFAULT 1,
  title        TEXT,
  file_path    TEXT NOT NULL,
  date         TEXT,
  place        TEXT,
  photographer TEXT,
  description  TEXT,
  source       TEXT,
  status       TEXT NOT NULL DEFAULT 'approved',
  created_by   INTEGER,
  updated_by   INTEGER,
  created_at   TEXT DEFAULT (datetime('now','localtime')),
  updated_at   TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_photo_date ON photos(date);

-- ---------- 视频 ----------

CREATE TABLE IF NOT EXISTS videos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  title       TEXT,
  file_path   TEXT,
  cover       TEXT,
  date        TEXT,
  place       TEXT,
  duration    INTEGER,
  description TEXT,
  source      TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 音频 ----------

CREATE TABLE IF NOT EXISTS audios (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  title       TEXT,
  file_path   TEXT,
  date        TEXT,
  place       TEXT,
  duration    INTEGER,
  description TEXT,
  source      TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 口述历史 ----------

CREATE TABLE IF NOT EXISTS oral_histories (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id    INTEGER NOT NULL DEFAULT 1,
  title        TEXT NOT NULL,
  narrator_name TEXT,
  interviewer  TEXT,
  oral_date    TEXT,
  location     TEXT,
  audio_path   TEXT,
  video_path   TEXT,
  transcript   TEXT,
  summary      TEXT,
  status       TEXT NOT NULL DEFAULT 'approved',
  created_by   INTEGER,
  updated_by   INTEGER,
  created_at   TEXT DEFAULT (datetime('now','localtime')),
  updated_at   TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 家族故事 ----------

CREATE TABLE IF NOT EXISTS stories (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  title       TEXT NOT NULL,
  content     TEXT,
  author      TEXT,
  story_date  TEXT,
  photos      TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 文献档案 ----------

CREATE TABLE IF NOT EXISTS documents (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  title       TEXT NOT NULL,
  doc_type    TEXT DEFAULT '其他',   -- 老族谱/家书/日记/证书/扫描件/历史文件/其他
  doc_date    TEXT,
  author      TEXT,
  file_path   TEXT,
  description TEXT,
  source      TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 珍贵物品 ----------

CREATE TABLE IF NOT EXISTS family_objects (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id      INTEGER NOT NULL DEFAULT 1,
  name           TEXT NOT NULL,
  category       TEXT DEFAULT '其他',
  holder         TEXT,
  original_owner TEXT,
  era            TEXT,
  history        TEXT,
  photos         TEXT,
  story          TEXT,
  status         TEXT NOT NULL DEFAULT 'approved',
  created_by     INTEGER,
  updated_by     INTEGER,
  created_at     TEXT DEFAULT (datetime('now','localtime')),
  updated_at     TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 家训 / 家规 / 家族文化 ----------

CREATE TABLE IF NOT EXISTS family_rules (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  category    TEXT DEFAULT '家训',   -- 家训/家规/格言/字辈诗/祭祀传统/节日/仪式
  title       TEXT,
  content     TEXT NOT NULL,
  source      TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 家族传统 ----------

CREATE TABLE IF NOT EXISTS family_traditions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  name        TEXT NOT NULL,
  category    TEXT DEFAULT '传统',
  content     TEXT,
  origin      TEXT,
  photo       TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- ---------- 成就 / 荣誉 ----------

CREATE TABLE IF NOT EXISTS achievements (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  person_id   INTEGER NOT NULL,
  category    TEXT DEFAULT '职业',   -- 教育/工作/职业/荣誉/社会贡献/家族贡献
  title       TEXT NOT NULL,
  year        TEXT,
  description TEXT,
  source      TEXT,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
);

-- ---------- 逝者纪念 ----------

CREATE TABLE IF NOT EXISTS memorials (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id   INTEGER NOT NULL DEFAULT 1,
  person_id   INTEGER NOT NULL UNIQUE,
  title       TEXT DEFAULT '永远铭记',
  epitaph     TEXT,                    -- 纪念文字 / 生平
  is_published INTEGER NOT NULL DEFAULT 1,
  created_by  INTEGER,
  updated_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
);

-- ---------- 纪念留言 ----------

CREATE TABLE IF NOT EXISTS memorial_messages (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  memorial_id INTEGER NOT NULL,
  user_id     INTEGER,
  author_name TEXT,
  content     TEXT NOT NULL,
  photo       TEXT,
  is_public   INTEGER NOT NULL DEFAULT 1,
  status      TEXT NOT NULL DEFAULT 'approved',
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (memorial_id) REFERENCES memorials(id) ON DELETE CASCADE
);

-- ---------- 墓地 / 墓碑 ----------

CREATE TABLE IF NOT EXISTS cemeteries (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id      INTEGER NOT NULL DEFAULT 1,
  name           TEXT NOT NULL,
  park_name      TEXT,                  -- 墓园名称（公墓/陵园全称）
  area           TEXT,                  -- 墓区
  plot           TEXT,                  -- 墓位
  row_no         TEXT,                  -- 排
  col_no         TEXT,                  -- 列
  grave_no       TEXT,                  -- 号
  tombstone_no   TEXT,                  -- 墓碑编号
  vault_no       TEXT,                  -- 墓穴编号
  address        TEXT,
  lat            REAL,
  lng            REAL,
  buried_date    TEXT,
  portrait_photo TEXT,                  -- 墓碑正面
  side_photo     TEXT,
  panorama_photo TEXT,
  entrance_photo TEXT,
  road_photo     TEXT,
  diagram_path   TEXT,                  -- 位置示意图
  diagram_marker_x REAL,                -- 示意图标记点(百分比)
  diagram_marker_y REAL,
  epitaph        TEXT,                  -- 碑文
  stone_text     TEXT,                  -- 墓碑文字
  stone_history  TEXT,
  route_note     TEXT,                  -- 路线说明
  person_id      INTEGER,               -- 关联逝者（主葬者，兼容旧数据）
  note           TEXT,
  status         TEXT NOT NULL DEFAULT 'approved',
  created_by     INTEGER,
  updated_by     INTEGER,
  created_at     TEXT DEFAULT (datetime('now','localtime')),
  updated_at     TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_cemetery_person ON cemeteries(person_id);

-- ---------- 墓地安葬者（一个墓地可安葬多位逝者） ----------

CREATE TABLE IF NOT EXISTS cemetery_burials (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cemetery_id INTEGER NOT NULL,
  person_id   INTEGER NOT NULL,
  buried_date TEXT,
  note        TEXT,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE (cemetery_id, person_id),
  FOREIGN KEY (cemetery_id) REFERENCES cemeteries(id) ON DELETE CASCADE,
  FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_burial_person ON cemetery_burials(person_id);

-- ---------- 迁葬记录 ----------

CREATE TABLE IF NOT EXISTS grave_migrations (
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
);
CREATE INDEX IF NOT EXISTS idx_grave_mig_person ON grave_migrations(person_id);

-- ---------- 墓碑照片 ----------

CREATE TABLE IF NOT EXISTS grave_photos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cemetery_id INTEGER NOT NULL,
  category    TEXT DEFAULT '墓碑',     -- 正面/侧面/全景/入口/道路
  file_path   TEXT NOT NULL,
  note        TEXT,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (cemetery_id) REFERENCES cemeteries(id) ON DELETE CASCADE
);

-- ---------- 通用实体关联（人物↔照片/事件/故事/文献等 多对多） ----------

CREATE TABLE IF NOT EXISTS entity_links (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  from_type  TEXT NOT NULL,             -- person/event/story/document/photo/video/audio/oral_history/location/house/site/migration/object/cemetery/era
  from_id    INTEGER NOT NULL,
  to_type    TEXT NOT NULL,
  to_id      INTEGER NOT NULL,
  role       TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE (from_type, from_id, to_type, to_id, role)
);
CREATE INDEX IF NOT EXISTS idx_link_from ON entity_links(from_type, from_id);
CREATE INDEX IF NOT EXISTS idx_link_to ON entity_links(to_type, to_id);

-- ---------- 人生经历（人物时间轴） ----------

CREATE TABLE IF NOT EXISTS life_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  person_id   INTEGER NOT NULL,
  year        INTEGER,
  month       INTEGER,
  day         INTEGER,
  date_note   TEXT,                     -- 年份不确定时描述
  title       TEXT NOT NULL,
  description TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  updated_at  TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
);

-- ---------- 用户 / 角色 / 权限 ----------

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name  TEXT,
  role_code     TEXT NOT NULL DEFAULT 'guest',  -- super_admin/family_admin/editor/family_member/guest
  email         TEXT,
  phone         TEXT,
  status        TEXT NOT NULL DEFAULT 'active',
  last_login    TEXT,
  created_by    INTEGER,
  updated_by    INTEGER,
  created_at    TEXT DEFAULT (datetime('now','localtime')),
  updated_at    TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS roles (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS permissions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code        TEXT NOT NULL UNIQUE,
  name        TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id       INTEGER NOT NULL,
  permission_id INTEGER NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- ---------- 数据版本历史 ----------

CREATE TABLE IF NOT EXISTS data_revisions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,            -- persons/family_events/...
  entity_id   INTEGER NOT NULL,
  field_name  TEXT,
  old_value   TEXT,
  new_value   TEXT,
  reason      TEXT,
  user_id     INTEGER,
  user_name   TEXT,
  created_at  TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_revision_entity ON data_revisions(entity_type, entity_id);

-- ---------- 成员贡献记录 ----------

CREATE TABLE IF NOT EXISTS contributions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER,
  user_name   TEXT,
  action      TEXT,                     -- 添加/修改/删除
  entity_type TEXT,
  entity_id   INTEGER,
  detail      TEXT,
  created_at  TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_contribution_user ON contributions(user_id);

-- ---------- 内容审核 ----------

CREATE TABLE IF NOT EXISTS submissions (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type      TEXT NOT NULL,       -- persons/photos/stories/memorial_messages/...
  entity_id        INTEGER,             -- 修改已有数据时指向原记录
  action           TEXT NOT NULL,       -- create/update/delete
  data             TEXT,                -- JSON 载荷
  submitted_by     INTEGER,
  submitted_by_name TEXT,
  status           TEXT NOT NULL DEFAULT 'pending', -- pending/approved/rejected
  review_note      TEXT,
  reviewed_by      INTEGER,
  reviewed_at      TEXT,
  created_at       TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_submission_status ON submissions(status);

-- ---------- 纪念点烛记录 ----------

CREATE TABLE IF NOT EXISTS memorial_candles (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  memorial_id INTEGER NOT NULL,
  user_id     INTEGER,
  author_name TEXT,
  count       INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (memorial_id) REFERENCES memorials(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_candle_memorial ON memorial_candles(memorial_id);

-- ---------- 邀请码 ----------

CREATE TABLE IF NOT EXISTS invites (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code        TEXT NOT NULL UNIQUE,
  status      TEXT NOT NULL DEFAULT 'unused', -- unused/used/revoked
  used_by     INTEGER,
  used_at     TEXT,
  created_by  INTEGER,
  created_at  TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_invite_code ON invites(code);
