'use strict';
/**
 * 初始化基础数据：角色 / 权限 / 默认家族 / 信息来源 / 管理员账号
 * 可重复执行（幂等）。
 */
const bcrypt = require('bcryptjs');
const { db, now } = require('./connection');
const config = require('../config');

const roles = [
  { code: 'super_admin',   name: '系统管理员', description: '系统级权限，管理全部数据与管理员账号' },
  { code: 'family_admin',  name: '家族管理员', description: '管理全部家族数据、审核内容、管理成员' },
  { code: 'editor',        name: '编辑者',     description: '编辑人物、事件、照片、故事等' },
  { code: 'family_member', name: '家族成员',   description: '查看、提交资料、上传照片、留言' },
  { code: 'guest',         name: '访客',       description: '仅查看公开内容' }
];

const permissions = [
  { code: 'content.read_public', name: '阅读公开内容' },
  { code: 'content.read_member', name: '阅读家族内部内容' },
  { code: 'content.submit',      name: '提交资料（待审核）' },
  { code: 'content.upload',      name: '上传照片/文件' },
  { code: 'content.edit',        name: '编辑内容' },
  { code: 'content.review',      name: '审核内容' },
  { code: 'admin.manage_users',  name: '管理成员账号' },
  { code: 'admin.manage_system', name: '系统设置' }
];

// 角色 -> 权限
const rolePerms = {
  guest:         ['content.read_public'],
  family_member: ['content.read_public', 'content.read_member', 'content.submit', 'content.upload'],
  editor:        ['content.read_public', 'content.read_member', 'content.submit', 'content.upload', 'content.edit'],
  family_admin:  ['content.read_public', 'content.read_member', 'content.submit', 'content.upload', 'content.edit', 'content.review', 'admin.manage_users'],
  super_admin:   ['content.read_public', 'content.read_member', 'content.submit', 'content.upload', 'content.edit', 'content.review', 'admin.manage_users', 'admin.manage_system']
};

const dataSources = [
  ['族谱', '家族祖传族谱', '已确认'],
  ['官方档案', '户籍、出生证明、政府部门档案', '已确认'],
  ['家族成员口述', '家族长辈回忆', '待确认'],
  ['照片', '家族历史照片', '基本可信'],
  ['墓碑', '墓碑碑文', '已确认'],
  ['家书', '家族往来书信', '基本可信'],
  ['网络资料', '互联网公开资料', '待确认'],
  ['其他', '其他来源', '待确认']
];

const stmt = {
  role: db.prepare('INSERT OR IGNORE INTO roles(code,name,description) VALUES(?,?,?)'),
  perm: db.prepare('INSERT OR IGNORE INTO permissions(code,name,description) VALUES(?,?,?)'),
  rolePerm: db.prepare('INSERT OR IGNORE INTO role_permissions(role_id,permission_id) VALUES(?,?)'),
  source: db.prepare('INSERT OR IGNORE INTO data_sources(name,description,credibility) VALUES(?,?,?)'),
  family: db.prepare('INSERT OR IGNORE INTO families(id,name,surname,slogan,intro) VALUES(1,?,?,?,?)'),
  userCount: db.prepare('SELECT COUNT(*) c FROM users WHERE role_code=?'),
  user: db.prepare('INSERT OR IGNORE INTO users(username,password_hash,display_name,role_code) VALUES(?,?,?,?)')
};

for (const r of roles) stmt.role.run(r.code, r.name, r.description);
for (const p of permissions) stmt.perm.run(p.code, p.name, p.description);

const permIds = {};
for (const p of permissions) permIds[p.code] = db.prepare('SELECT id FROM permissions WHERE code=?').get(p.code).id;
for (const [roleCode, codes] of Object.entries(rolePerms)) {
  const role = db.prepare('SELECT id FROM roles WHERE code=?').get(roleCode);
  for (const c of codes) stmt.rolePerm.run(role.id, permIds[c]);
}

for (const s of dataSources) stmt.source.run(...s);

stmt.family.run('张氏家族', '张', '记录过去 · 铭记先人 · 连接家族 · 传承未来', '张氏家族自山西洪洞迁至成都，历经六世，枝繁叶茂。');

// 管理员账号
if (!stmt.userCount.get('super_admin').c) {
  const hash = bcrypt.hashSync(config.ADMIN_PASSWORD, 10);
  stmt.user.run(config.ADMIN_USERNAME, hash, config.ADMIN_NAME, 'super_admin');
  console.log(`[setup] 已创建管理员账号：${config.ADMIN_USERNAME}`);
}

// 演示成员账号
for (const [u, p, n, role] of [
  ['family_admin', 'family_admin123', '家族管理员·张建国', 'family_admin'],
  ['editor01', 'editor123', '编辑·张智明', 'editor'],
  ['member01', 'member123', '家族成员·张信芳', 'family_member']
]) {
  if (!db.prepare('SELECT id FROM users WHERE username=?').get(u)) {
    db.prepare('INSERT INTO users(username,password_hash,display_name,role_code) VALUES(?,?,?,?)')
      .run(u, bcrypt.hashSync(p, 10), n, role);
  }
}

const t = now();
db.prepare('INSERT OR IGNORE INTO settings(key,value) VALUES (?,?)').run('db_version', '1.0');
db.prepare('INSERT OR IGNORE INTO settings(key,value) VALUES (?,?)').run('created_at', t);
db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES ('seed_loaded','no')").run();

console.log('[setup] 基础数据初始化完成');
