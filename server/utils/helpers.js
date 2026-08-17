'use strict';
const { db } = require('../db/connection');

const ROLE_RANK = { guest: 0, family_member: 1, editor: 2, family_admin: 3, super_admin: 4 };

function userRank(user) {
  return user ? (ROLE_RANK[user.role_code] || 0) : 0;
}

/** 人物隐私可见性过滤 */
function canSeePerson(person, user) {
  const priv = person && person.privacy != null ? person.privacy : 0;
  const need = priv === 3 ? 4 : priv === 2 ? 3 : priv === 1 ? 1 : 0;
  return userRank(user) >= need;
}

/** 脱敏：非编辑者不可见手机/身份证/住址 */
function sanitizePerson(p, user) {
  if (!p) return p;
  const out = { ...p };
  if (userRank(user) < 2) {
    delete out.phone;
    delete out.id_card;
    delete out.address;
  }
  return out;
}

/** 过滤列表（隐私 + 状态） */
function visiblePersons(rows, user) {
  const rank = userRank(user);
  return rows.filter((r) => {
    if (r.status !== 'approved' && rank < 2) return false;
    return canSeePerson(r, user);
  });
}

function logRevision({ entity_type, entity_id, field_name, old_value, new_value, reason, user }) {
  db.prepare(`INSERT INTO data_revisions(entity_type,entity_id,field_name,old_value,new_value,reason,user_id,user_name)
              VALUES(?,?,?,?,?,?,?,?)`)
    .run(entity_type, entity_id, field_name,
      old_value == null ? null : String(old_value),
      new_value == null ? null : String(new_value),
      reason || null,
      user && user.id, user && (user.display_name || user.username));
}

function logContribution({ user, action, entity_type, entity_id, detail }) {
  db.prepare('INSERT INTO contributions(user_id,user_name,action,entity_type,entity_id,detail) VALUES(?,?,?,?,?,?)')
    .run(user && user.id, user && (user.display_name || user.username), action, entity_type, entity_id, detail || null);
}

/** 记录字段级差异到 data_revisions */
function diffAndLog({ entity_type, entity_id, oldRow, newRow, user, reason }) {
  if (!oldRow || !newRow) return;
  for (const key of Object.keys(newRow)) {
    const ov = oldRow[key];
    const nv = newRow[key];
    if (String(ov ?? '') !== String(nv ?? '')) {
      logRevision({ entity_type, entity_id, field_name: key, old_value: ov, new_value: nv, reason, user });
    }
  }
}

// 关系反向标签（用于路径推算与显示）
const REL_INVERSE = {
  father: '子女', mother: '子女', child: '父母',
  spouse: '配偶', sibling: '兄弟姐妹',
  stepfather: '继子女', stepmother: '继子女',
  adopted: '养父母', adopted_to: '继父母',
  guardian: '被监护人', custom: '关系'
};

/** 获取某人的所有邻居（去重、合并标签） */
function getNeighbors(personId) {
  const rows = db.prepare(
    `SELECT person_a_id, person_b_id, relation_type, relation_label
     FROM person_relationships WHERE status='approved' AND (person_a_id=? OR person_b_id=?)`
  ).all(personId, personId);
  const map = new Map();
  for (const r of rows) {
    if (r.person_a_id === personId) {
      if (!map.has(r.person_b_id)) map.set(r.person_b_id, r.relation_label);
    } else {
      const label = REL_INVERSE[r.relation_type] || r.relation_label;
      if (!map.has(r.person_a_id)) map.set(r.person_a_id, label);
    }
  }
  return [...map.entries()].map(([id, label]) => ({ id, label }));
}

/** 人物A到人物B的关系路径（BFS） */
function findPath(aId, bId, limit = 12) {
  if (aId === bId) return [{ id: aId, label: '本人' }];
  const visited = new Set([aId]);
  const queue = [[aId, []]];
  while (queue.length) {
    const [cur, path] = queue.shift();
    if (path.length >= limit) continue;
    for (const n of getNeighbors(cur)) {
      if (visited.has(n.id)) continue;
      const np = [...path, { id: n.id, label: n.label }];
      if (n.id === bId) return np;
      visited.add(n.id);
      queue.push([n.id, np]);
    }
  }
  return null;
}

/** 获取父母/配偶/子女/兄弟姐妹（双向存储，自动去重） */
function getFamily(personId) {
  const rows = db.prepare(
    `SELECT person_a_id, person_b_id, relation_type, relation_label
     FROM person_relationships WHERE status='approved' AND (person_a_id=? OR person_b_id=?)`
  ).all(personId, personId);
  const out = { parents: new Set(), spouses: new Set(), children: new Set(), siblings: new Set() };
  for (const r of rows) {
    const a = r.person_a_id, b = r.person_b_id;
    switch (r.relation_type) {
      case 'father':
      case 'mother':
        // 存储约定：a=父/母，b=子女
        if (b === personId) out.parents.add(a); // 我是其子女
        if (a === personId) out.children.add(b); // 我是其父母
        break;
      case 'child':
        // 存储约定：a=子女，b=父/母
        if (a === personId) out.parents.add(b); // 我是其子女
        if (b === personId) out.children.add(a); // 我是其父母
        break;
      case 'spouse':
        out.spouses.add(a === personId ? b : a);
        break;
      case 'sibling':
        out.siblings.add(a === personId ? b : a);
        break;
      default:
        break;
    }
  }
  return {
    parents: [...out.parents],
    spouses: [...out.spouses],
    children: [...out.children],
    siblings: [...out.siblings]
  };
}

module.exports = {
  ROLE_RANK, userRank, canSeePerson, sanitizePerson, visiblePersons,
  logRevision, logContribution, diffAndLog, getNeighbors, findPath, getFamily
};
