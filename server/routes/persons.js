'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const {
  userRank, canSeePerson, sanitizePerson, visiblePersons,
  logRevision, logContribution, diffAndLog, getFamily, getNeighbors, findPath
} = require('../utils/helpers');
const router = express.Router();

// ---------------- 查询辅助 ----------------
const PERSON_COLS = `
  p.*, g.label AS gen_label, g.char AS gen_char2,
  b.name AS branch_name,
  s.name AS source_name`;

const personSelect = (extraWhere = '1=1', params = []) => db.prepare(`
  SELECT ${PERSON_COLS} FROM persons p
  LEFT JOIN generations g ON g.id = p.generation_id
  LEFT JOIN branches b ON b.id = p.branch_id
  LEFT JOIN data_sources s ON s.id = p.source_id
  WHERE ${extraWhere} AND p.deleted_at IS NULL`).all(...params);

function decorate(p, user) {
  const fam = getFamily(p.id);
  return {
    ...sanitizePerson(p, user),
    _family: fam,
    parentCount: fam.parents.length,
    spouseCount: fam.spouses.length,
    childCount: fam.children.length,
    siblingCount: fam.siblings.length
  };
}

function toDetail(p, user) {
  const life = db.prepare('SELECT * FROM life_events WHERE person_id=? ORDER BY year IS NULL, year, sort_order').all(p.id);
  const achievements = db.prepare('SELECT * FROM achievements WHERE person_id=? AND status=\'approved\' ORDER BY year IS NULL, year').all(p.id);
  const photos = db.prepare(`SELECT f.id AS photo_id, f.file_path, f.title, f.date, f.description FROM entity_links l
    JOIN photos f ON f.id=l.to_id AND f.status='approved'
    WHERE l.from_type='person' AND l.from_id=?`).all(p.id);
  const events = db.prepare(`SELECT e.id, e.title, e.event_year, e.event_date, e.event_type, e.event_place
    FROM entity_links l JOIN family_events e ON e.id=l.to_id
    WHERE l.from_type='person' AND l.from_id=? AND e.status='approved'
    ORDER BY e.event_year IS NULL, e.event_year`).all(p.id);
  const stories = db.prepare(`SELECT st.id, st.title, st.story_date, st.author FROM entity_links l
    JOIN stories st ON st.id=l.to_id AND st.status='approved'
    WHERE l.from_type='person' AND l.from_id=?`).all(p.id);
  const family = getFamily(p.id);
  const byId = {};
  const famIds = [...family.parents, ...family.spouses, ...family.children, ...family.siblings];
  for (const id of famIds) byId[id] = true;
  const relPeople = famIds.length
    ? db.prepare(`SELECT p.id, p.name, p.portrait, p.birth_date, p.death_date, p.is_alive, p.gender, p.generation_char, b.name AS branch_name FROM persons p LEFT JOIN branches b ON b.id=p.branch_id WHERE p.id IN (${famIds.map(() => '?').join(',')})`).all(...famIds)
    : [];
  const relMap = {};
  for (const rp of relPeople) relMap[rp.id] = rp;
  const format = (ids) => ids.filter((id) => relMap[id]).map((id) => relMap[id]);
  return {
    ...sanitizePerson(p, user),
    life_events: life,
    achievements,
    photos,
    events,
    stories,
    parents: format(family.parents),
    spouses: format(family.spouses),
    children: format(family.children),
    siblings: format(family.siblings),
    neighborCount: getNeighbors(p.id).length
  };
}

// ---------------- 列表 ----------------
router.get('/', (req, res) => {
  const { keyword, gender, gen, char, branch_id, alive, deceased, is_ancestor, page = 1, limit = 100 } = req.query;
  const where = ['p.deleted_at IS NULL'];
  const params = [];
  const rank = userRank(req.user);

  if (keyword) {
    where.push('(p.name LIKE ? OR p.alias_name LIKE ? OR p.courtesy_name LIKE ? OR p.art_name LIKE ?)');
    const k = `%${keyword}%`;
    params.push(k, k, k, k);
  }
  if (gender) { where.push('p.gender=?'); params.push(gender); }
  if (gen) { where.push('p.generation_no=?'); params.push(Number(gen)); }
  if (char) { where.push('p.generation_char=?'); params.push(char); }
  if (branch_id) { where.push('p.branch_id=?'); params.push(Number(branch_id)); }
  if (alive !== undefined && alive !== '') { where.push('p.is_alive=?'); params.push(alive === '1' ? 1 : 0); }
  if (deceased !== undefined && deceased !== '') { where.push('p.is_deceased=?'); params.push(deceased === '1' ? 1 : 0); }
  if (is_ancestor !== undefined && is_ancestor !== '') { where.push('p.is_ancestor=?'); params.push(is_ancestor === '1' ? 1 : 0); }
  if (rank < 2) where.push("p.status='approved'");
  if (rank < 2) where.push('p.privacy <= ?'), params.push(rank);

  const total = db.prepare(`SELECT COUNT(*) c FROM persons p WHERE ${where.join(' AND ')}`).get(...params).c;
  const rows = db.prepare(`
    SELECT ${PERSON_COLS} FROM persons p
    LEFT JOIN generations g ON g.id = p.generation_id
    LEFT JOIN branches b ON b.id = p.branch_id
    LEFT JOIN data_sources s ON s.id = p.source_id
    WHERE ${where.join(' AND ')}
    ORDER BY p.generation_no IS NULL, p.generation_no, p.sibling_order IS NULL, p.sibling_order, p.id
    LIMIT ? OFFSET ?`).all(...params, Number(limit), (Number(page) - 1) * Number(limit));

  res.json({
    total,
    page: Number(page),
    limit: Number(limit),
    items: visiblePersons(rows, req.user).map((p) => decorate(p, req.user))
  });
});

// ---------------- 族谱（按世代组织） ----------------
router.get('/genealogy', (req, res) => {
  const gens = db.prepare('SELECT id,no,label,char FROM generations ORDER BY no').all();
  const rows = personSelect('p.status=\'approved\'', []);
  let visibleCount = 0;
  const out = gens.map((g) => {
    const ps = visiblePersons(rows.filter((p) => p.generation_no === g.no), req.user);
    visibleCount += ps.length;
    return { ...g, persons: ps.map((p) => decorate(p, req.user)) };
  });
  res.json({ generations: out, total: visibleCount });
});

// GET /api/relationships （全部关系，供后台关系管理）
router.get('/relationships', requireRole(2), (req, res) => {
  const rows = db.prepare(`SELECT pr.id, pr.person_a_id, a.name AS a_name, pr.relation_type, pr.relation_label,
    pr.person_b_id, b.name AS b_name, pr.note, pr.status, pr.created_at
    FROM person_relationships pr
    JOIN persons a ON a.id=pr.person_a_id
    JOIN persons b ON b.id=pr.person_b_id
    WHERE pr.status='approved' AND a.deleted_at IS NULL AND b.deleted_at IS NULL ORDER BY pr.id DESC LIMIT 500`).all();
  res.json({ items: rows.map((r) => ({ ...r, person_id: r.person_a_id, related_person_id: r.person_b_id })) });
});

// ---------------- 详情 ----------------
router.get('/:id', (req, res) => {
  const p = db.prepare(`SELECT ${PERSON_COLS} FROM persons p
    LEFT JOIN generations g ON g.id = p.generation_id
    LEFT JOIN branches b ON b.id = p.branch_id
    LEFT JOIN data_sources s ON s.id = p.source_id
    WHERE p.id=? AND p.deleted_at IS NULL`).get(Number(req.params.id));
  if (!p) return res.status(404).json({ error: '人物不存在' });
  if (!canSeePerson(p, req.user)) return res.status(403).json({ error: '无权查看该人物资料' });
  if (p.status !== 'approved' && userRank(req.user) < 2) return res.status(404).json({ error: '人物不存在' });
  res.json(toDetail(p, req.user));
});

// ---------------- 祖先/后代树 ----------------
router.get('/:id/tree', (req, res) => {
  const root = db.prepare('SELECT id,name,portrait,generation_no,generation_char,birth_date,death_date,is_alive FROM persons WHERE id=?').get(Number(req.params.id));
  if (!root) return res.status(404).json({ error: '人物不存在' });
  const rows = personSelect('p.status=\'approved\'', []);
  const byId = {};
  for (const r of rows) byId[r.id] = r;
  const families = {};
  for (const r of rows) families[r.id] = getFamily(r.id);

  function ancestors(id) {
    const fam = families[id];
    if (!fam || !fam.parents.length) return { person: byId[id], parents: [] };
    return { person: byId[id], parents: fam.parents.map(ancestors) };
  }
  function descendants(id) {
    const fam = families[id];
    if (!fam || !fam.children.length) return { person: byId[id], children: [] };
    return { person: byId[id], children: fam.children.map(descendants) };
  }
  res.json({
    root: byId[root.id],
    ancestors: ancestors(root.id),
    descendants: descendants(root.id)
  });
});

// ---------------- 关系路径 ----------------
router.get('/:id/relation-to/:otherId', (req, res) => {
  const a = Number(req.params.id);
  const b = Number(req.params.otherId);
  const path = findPath(a, b);
  if (!path) return res.json({ found: false, path: [] });
  const ids = [a, ...path.map((n) => n.id)];
  const rows = db.prepare(`SELECT id,name,generation_char,birth_date,death_date FROM persons WHERE id IN (${ids.map(() => '?').join(',')})`).all(...ids);
  const map = {};
  for (const r of rows) map[r.id] = r;
  const chain = [{ person: map[a], label: '本人' }, ...path.map((n) => ({ person: map[n.id], label: n.label }))];
  res.json({ found: true, path: chain });
});

// ---------------- 创建 ----------------
router.post('/', requireRole(2), (req, res) => {
  const d = req.body || {};
  if (!d.name) return res.status(400).json({ error: '姓名不能为空' });
  if (d.gender && !['男', '女', '未知'].includes(d.gender)) return res.status(400).json({ error: '性别取值不正确' });

  const t = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const { genNo, genChar } = deriveGeneration(d);
  const branchId = d.branch_id || (d.branch_name ? resolveBranch(d.branch_name) : null);
  const sourceId = d.source_id || resolveSource(d.source_id || d.source_name);

  const r = db.prepare(`INSERT INTO persons(
    family_id,name,alias_name,courtesy_name,art_name,gender,birth_date,birth_date_uncertain,
    death_date,death_date_uncertain,birth_place,death_place,is_alive,identity_notes,portrait,bio,
    generation_id,generation_no,generation_char,branch_id,sibling_order,clan_identity,
    occupation,occupation_category,education,phone,id_card,address,is_ancestor,is_deceased,privacy,note,source_id,
    created_by,updated_by,created_at,updated_at) VALUES(
    1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,
    ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    d.name, d.alias_name || null, d.courtesy_name || null, d.art_name || null, d.gender || '男',
    d.birth_date || null, d.birth_date_uncertain ? 1 : 0, d.death_date || null,
    d.death_date_uncertain ? 1 : 0, d.birth_place || null, d.death_place || null,
    d.is_alive === false ? 0 : 1, d.identity_notes || null, d.portrait || null, d.bio || null,
    d.generation_id || (genNo ? db.prepare('SELECT id FROM generations WHERE no=?').get(genNo)?.id : null),
    genNo ?? d.generation_no ?? null, genChar ?? d.generation_char ?? null,
    branchId, d.sibling_order || null, d.clan_identity || null,
    d.occupation || null, d.occupation_category || null, d.education || null,
    d.phone || null, d.id_card || null, d.address || null,
    d.is_ancestor ? 1 : 0, d.is_deceased ? 1 : 0, d.privacy ?? 0, d.note || null, sourceId,
    req.user.id, req.user.id, t, t);
  const id = r.lastInsertRowid;

  // 自动建立父母/配偶关系
  if (d.father_id || d.mother_id || d.spouse_id) {
    const insRel = db.prepare('INSERT OR IGNORE INTO person_relationships(family_id,person_a_id,relation_type,relation_label,person_b_id,status,created_by,updated_by,created_at,updated_at) VALUES(1,?,?,?,?,?,?,?,?,?)');
    if (d.father_id) { insRel.run(d.father_id, 'father', '父亲', id, 'approved', req.user.id, req.user.id, t, t); insRel.run(id, 'child', '子女', d.father_id, 'approved', req.user.id, req.user.id, t, t); }
    if (d.mother_id) { insRel.run(d.mother_id, 'mother', '母亲', id, 'approved', req.user.id, req.user.id, t, t); insRel.run(id, 'child', '子女', d.mother_id, 'approved', req.user.id, req.user.id, t, t); }
    if (d.spouse_id) { insRel.run(d.spouse_id, 'spouse', '配偶', id, 'approved', req.user.id, req.user.id, t, t); insRel.run(id, 'spouse', '配偶', d.spouse_id, 'approved', req.user.id, req.user.id, t, t); }
  }

  logContribution({ user: req.user, action: '添加', entity_type: 'person', entity_id: id, detail: `新增人物「${d.name}」` });
  res.status(201).json({ id });
});

// ---------------- 更新 ----------------
router.put('/:id', requireRole(2), (req, res) => {
  const id = Number(req.params.id);
  const old = db.prepare('SELECT * FROM persons WHERE id=?').get(id);
  if (!old) return res.status(404).json({ error: '人物不存在' });
  const d = req.body || {};
  const allowed = ['name','alias_name','courtesy_name','art_name','gender','birth_date','birth_date_uncertain',
    'death_date','death_date_uncertain','birth_place','death_place','is_alive','identity_notes','portrait','bio',
    'bio_detail','career_history','main_achievements','contributions','evaluation',
    'generation_id','generation_no','generation_char','branch_id','sibling_order','clan_identity','occupation',
    'occupation_category','education','phone','id_card','address','is_ancestor','is_deceased','privacy','note','source_id','status'];
  const sets = [];
  const vals = [];
  for (const f of allowed) {
    if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  }
  if (!sets.length) return res.status(400).json({ error: '没有需要更新的字段' });
  sets.push('updated_at=datetime(\'now\',\'localtime\')'); sets.push('updated_by=?');
  vals.push(req.user.id, id);
  db.prepare(`UPDATE persons SET ${sets.join(',')} WHERE id=?`).run(...vals);
  const updated = db.prepare('SELECT * FROM persons WHERE id=?').get(id);
  diffAndLog({ entity_type: 'person', entity_id: id, oldRow: old, newRow: updated, user: req.user, reason: d.reason });
  logContribution({ user: req.user, action: '修改', entity_type: 'person', entity_id: id, detail: `修改人物「${updated.name}」` });
  res.json({ ok: true });
});

// ---------------- 删除（软删除，保留关系历史） ----------------
// 删除前统计关联数据，供确认弹窗展示
router.get('/:id/delete-info', requireRole(2), (req, res) => {
  const id = Number(req.params.id);
  const p = db.prepare('SELECT name FROM persons WHERE id=? AND deleted_at IS NULL').get(id);
  if (!p) return res.status(404).json({ error: '人物不存在' });
  const count = (sql, ...args) => db.prepare(sql).get(...args).c;
  res.json({
    name: p.name,
    relationships: count("SELECT COUNT(*) c FROM person_relationships WHERE status='approved' AND (person_a_id=? OR person_b_id=?)", id, id),
    life_events: count('SELECT COUNT(*) c FROM life_events WHERE person_id=?', id),
    achievements: count('SELECT COUNT(*) c FROM achievements WHERE person_id=?', id),
    photos: count(`SELECT COUNT(*) c FROM entity_links l JOIN photos f ON f.id=l.to_id WHERE l.from_type='person' AND l.from_id=?`, id),
    events: count(`SELECT COUNT(*) c FROM entity_links l JOIN family_events e ON e.id=l.to_id WHERE l.from_type='person' AND l.from_id=?`, id),
    stories: count(`SELECT COUNT(*) c FROM entity_links l JOIN stories st ON st.id=l.to_id WHERE l.from_type='person' AND l.from_id=?`, id),
    memorials: count('SELECT COUNT(*) c FROM memorials WHERE person_id=?', id),
    cemeteries: count('SELECT COUNT(*) c FROM cemeteries WHERE person_id=?', id)
  });
});

router.delete('/:id', requireRole(3), (req, res) => {
  const id = Number(req.params.id);
  const p = db.prepare('SELECT name FROM persons WHERE id=? AND deleted_at IS NULL').get(id);
  if (!p) return res.status(404).json({ error: '人物不存在' });
  db.prepare("UPDATE persons SET deleted_at=datetime('now','localtime'), status='deleted', updated_at=datetime('now','localtime'), updated_by=? WHERE id=?").run(req.user.id, id);
  logContribution({ user: req.user, action: '删除', entity_type: 'person', entity_id: id, detail: `软删除人物「${p.name}」` });
  res.json({ ok: true });
});

// ---------------- 核心家庭关系（父亲/母亲/配偶，双向同步） ----------------
// GET /api/persons/:id/core-family
router.get('/:id/core-family', (req, res) => {
  const pid = Number(req.params.id);
  const father = db.prepare("SELECT person_a_id FROM person_relationships WHERE person_b_id=? AND relation_type='father' AND status='approved'").get(pid);
  const mother = db.prepare("SELECT person_a_id FROM person_relationships WHERE person_b_id=? AND relation_type='mother' AND status='approved'").get(pid);
  const spouses = db.prepare("SELECT person_a_id FROM person_relationships WHERE person_b_id=? AND relation_type='spouse' AND status='approved' UNION SELECT person_b_id FROM person_relationships WHERE person_a_id=? AND relation_type='spouse' AND status='approved'").all(pid, pid).map((r) => r.person_a_id);
  const children = db.prepare("SELECT person_a_id FROM person_relationships WHERE person_b_id=? AND relation_type='child' AND status='approved' UNION SELECT person_b_id FROM person_relationships WHERE person_a_id=? AND relation_type IN ('father','mother') AND status='approved'").all(pid, pid).map((r) => r.person_a_id || r.person_b_id);
  const siblings = db.prepare("SELECT person_a_id FROM person_relationships WHERE person_b_id=? AND relation_type='sibling' AND status='approved' UNION SELECT person_b_id FROM person_relationships WHERE person_a_id=? AND relation_type='sibling' AND status='approved'").all(pid, pid).map((r) => r.person_a_id || r.person_b_id);
  res.json({ father_id: father ? father.person_a_id : null, mother_id: mother ? mother.person_a_id : null, spouse_ids: spouses, child_ids: [...new Set(children)], sibling_ids: [...new Set(siblings)] });
});

// 双向写入一对关系
function insertPair(aId, bId, aType, bType, t, userId) {
  db.prepare('INSERT OR IGNORE INTO person_relationships(family_id,person_a_id,relation_type,relation_label,person_b_id,status,created_by,updated_by,created_at,updated_at) VALUES(1,?,?,?,?,?,?,?,?,?)')
    .run(aId, aType, aType === 'father' ? '父亲' : aType === 'mother' ? '母亲' : aType === 'spouse' ? '配偶' : aType === 'child' ? '子女' : aType, bId, 'approved', userId, userId, t, t);
}

// 清除某人现有指定关系（father/mother 行为 a=父/母 b=子女；child 反向行为 a=子女 b=父/母）
function clearRelation(pid, type) {
  if (type === 'father' || type === 'mother') {
    const cur = db.prepare('SELECT person_a_id FROM person_relationships WHERE person_b_id=? AND relation_type=? AND status=\'approved\'').get(pid, type);
    if (cur) {
      db.prepare("DELETE FROM person_relationships WHERE ((person_a_id=? AND person_b_id=?) OR (person_a_id=? AND person_b_id=?)) AND status='approved'")
        .run(cur.person_a_id, pid, pid, cur.person_a_id);
    }
  } else if (type === 'spouse') {
    db.prepare("DELETE FROM person_relationships WHERE relation_type='spouse' AND (person_a_id=? OR person_b_id=?) AND status='approved'").run(pid, pid);
  }
}

// PUT /api/persons/:id/family —— 设定核心家庭（父亲/母亲/配偶），自动双向同步
router.put('/:id/family', requireRole(2), (req, res) => {
  const pid = Number(req.params.id);
  const p = db.prepare('SELECT id FROM persons WHERE id=? AND deleted_at IS NULL').get(pid);
  if (!p) return res.status(404).json({ error: '人物不存在' });
  const d = req.body || {};
  const t = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const uid = req.user.id;

  if ('father_id' in d) {
    clearRelation(pid, 'father');
    const fid = d.father_id ? Number(d.father_id) : null;
    if (fid && fid !== pid) {
      insertPair(fid, pid, 'father', 'child', t, uid);
      insertPair(pid, fid, 'child', 'father', t, uid);
    }
  }
  if ('mother_id' in d) {
    clearRelation(pid, 'mother');
    const mid = d.mother_id ? Number(d.mother_id) : null;
    if (mid && mid !== pid) {
      insertPair(mid, pid, 'mother', 'child', t, uid);
      insertPair(pid, mid, 'child', 'mother', t, uid);
    }
  }
  if ('spouse_id' in d) {
    clearRelation(pid, 'spouse');
    const sid = d.spouse_id ? Number(d.spouse_id) : null;
    if (sid && sid !== pid) {
      insertPair(pid, sid, 'spouse', 'spouse', t, uid);
      insertPair(sid, pid, 'spouse', 'spouse', t, uid);
    }
  }
  logContribution({ user: req.user, action: '修改', entity_type: 'person', entity_id: pid, detail: '更新核心家庭关系' });
  res.json({ ok: true });
});

// ---------------- 人生经历 ----------------
router.get('/:id/life-events', (req, res) => {
  res.json(db.prepare('SELECT * FROM life_events WHERE person_id=? ORDER BY year IS NULL, year, sort_order').all(Number(req.params.id)));
});

router.post('/life-events', requireRole(2), (req, res) => {
  const { person_id, year, month, day, date_note, title, description } = req.body || {};
  if (!person_id || !title) return res.status(400).json({ error: '参数不完整' });
  const r = db.prepare('INSERT INTO life_events(person_id,year,month,day,date_note,title,description) VALUES(?,?,?,?,?,?,?)')
    .run(person_id, year || null, month || null, day || null, date_note || null, title, description || null);
  logContribution({ user: req.user, action: '添加', entity_type: 'life_event', entity_id: r.lastInsertRowid, detail: `添加人生经历「${title}」` });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/life-events/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const old = db.prepare('SELECT * FROM life_events WHERE id=?').get(Number(req.params.id));
  if (!old) return res.status(404).json({ error: '记录不存在' });
  const allowed = ['year', 'month', 'day', 'date_note', 'title', 'description', 'sort_order'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) { sets.push('updated_at=datetime(\'now\',\'localtime\')'); db.prepare(`UPDATE life_events SET ${sets.join(',')} WHERE id=?`).run(...vals, old.id); }
  res.json({ ok: true });
});

router.delete('/life-events/:id', requireRole(2), (req, res) => {
  db.prepare('DELETE FROM life_events WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 成就 ----------------
router.get('/:id/achievements', (req, res) => {
  res.json(db.prepare('SELECT * FROM achievements WHERE person_id=? ORDER BY year IS NULL, year').all(Number(req.params.id)));
});

router.post('/achievements', requireRole(2), (req, res) => {
  const { person_id, category, title, year, description, source } = req.body || {};
  if (!person_id || !title) return res.status(400).json({ error: '参数不完整' });
  const r = db.prepare('INSERT INTO achievements(person_id,category,title,year,description,source) VALUES(?,?,?,?,?,?)')
    .run(person_id, category || '职业', title, year || null, description || null, source || null);
  res.status(201).json({ id: r.lastInsertRowid });
});

router.delete('/achievements/:id', requireRole(2), (req, res) => {
  db.prepare('DELETE FROM achievements WHERE id=?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- 辅助 ----------------
function deriveGeneration(d) {
  let genNo = d.generation_no != null ? Number(d.generation_no) : null;
  if (genNo == null && (d.father_id || d.mother_id)) {
    const parent = d.father_id || d.mother_id;
    const p = db.prepare('SELECT generation_no FROM persons WHERE id=?').get(parent);
    if (p && p.generation_no != null) genNo = p.generation_no + 1;
  }
  let genChar = d.generation_char || null;
  if (genNo != null) {
    const g = db.prepare('SELECT id,char FROM generations WHERE no=?').get(genNo);
    if (g) { genChar = genChar || g.char; }
  }
  return { genNo, genChar };
}

function resolveBranch(name) {
  if (!name) return null;
  const b = db.prepare('SELECT id FROM branches WHERE name=?').get(name);
  if (b) return b.id;
  const r = db.prepare('INSERT INTO branches(family_id,name,description,sort_order) VALUES(1,?,?,99)').run(name, name);
  return r.lastInsertRowid;
}

function resolveSource(nameOrId) {
  if (!nameOrId) return null;
  if (Number.isInteger(Number(nameOrId))) return Number(nameOrId);
  const s = db.prepare('SELECT id FROM data_sources WHERE name=?').get(nameOrId);
  if (s) return s.id;
  const r = db.prepare('INSERT INTO data_sources(name) VALUES(?)').run(nameOrId);
  return r.lastInsertRowid;
}

// ---------------- 关系 ----------------
// GET /api/persons/:id/relationships
router.get('/:id/relationships', (req, res) => {
  const pid = Number(req.params.id);
  const rows = db.prepare(`SELECT pr.*, a.name AS a_name, b.name AS b_name, b.portrait AS b_portrait,
    b.generation_char, br.name AS b_branch FROM person_relationships pr
    JOIN persons a ON a.id=pr.person_a_id
    JOIN persons b ON b.id=pr.person_b_id
    LEFT JOIN branches br ON br.id=b.branch_id
    WHERE (pr.person_a_id=? OR pr.person_b_id=?) AND a.deleted_at IS NULL AND b.deleted_at IS NULL`).all(pid, pid);
  const out = rows.map((r) => {
    if (r.person_a_id === pid) return { id: r.id, other_id: r.person_b_id, other_name: r.b_name, relation_type: r.relation_type, label: r.relation_label, note: r.note };
    const inv = r.relation_type === 'spouse' ? '配偶' : r.relation_type === 'sibling' ? '兄弟姐妹' : r.relation_type === 'child' ? '父母' : r.relation_type === 'father' || r.relation_type === 'mother' ? '子女' : r.relation_label;
    return { id: r.id, other_id: r.person_a_id, other_name: r.a_name, relation_type: r.relation_type, label: inv, note: r.note };
  });
  res.json(out);
});

// POST /api/relationships
router.post('/relationships', requireRole(2), (req, res) => {
  const { person_a_id, person_b_id, relation_type, relation_label, note, symmetric } = req.body || {};
  if (!person_a_id || !person_b_id || !relation_type) return res.status(400).json({ error: '参数不完整' });
  if (person_a_id === person_b_id) return res.status(400).json({ error: '不能与自身建立关系' });
  const t = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const ins = db.prepare(`INSERT INTO person_relationships(family_id,person_a_id,relation_type,relation_label,person_b_id,note,status,created_by,updated_by,created_at,updated_at)
    VALUES(1,?,?,?,?,?,?,?,?,?,?)`);
  const r = ins.run(person_a_id, relation_type, relation_label || relation_type, person_b_id, note || null, 'approved', req.user.id, req.user.id, t, t);
  if (symmetric) {
    const invLabel = relation_type === 'spouse' ? '配偶' : relation_type === 'sibling' ? '兄弟姐妹' : relation_type === 'father' ? '子女' : relation_type === 'mother' ? '子女' : relation_type === 'child' ? '父母' : relation_label;
    ins.run(person_b_id, relation_type === 'spouse' || relation_type === 'sibling' ? relation_type : (relation_type === 'father' ? 'child' : relation_type === 'mother' ? 'child' : relation_type === 'child' ? 'father' : relation_type), invLabel, person_a_id, note || null, 'approved', req.user.id, req.user.id, t, t);
  }
  logContribution({ user: req.user, action: '添加', entity_type: 'relationship', entity_id: r.lastInsertRowid, detail: '新增人物关系' });
  res.status(201).json({ id: r.lastInsertRowid });
});

router.put('/relationships/:id', requireRole(2), (req, res) => {
  const d = req.body || {};
  const old = db.prepare('SELECT * FROM person_relationships WHERE id=?').get(Number(req.params.id));
  if (!old) return res.status(404).json({ error: '关系不存在' });
  const allowed = ['relation_type', 'relation_label', 'note', 'is_adopted', 'is_adopted_out', 'status'];
  const sets = [], vals = [];
  for (const f of allowed) if (d[f] !== undefined) { sets.push(`${f}=?`); vals.push(d[f]); }
  if (sets.length) { sets.push('updated_at=datetime(\'now\',\'localtime\')'); db.prepare(`UPDATE person_relationships SET ${sets.join(',')} WHERE id=?`).run(...vals, old.id); }
  res.json({ ok: true });
});

router.delete('/relationships/:id', requireRole(2), (req, res) => {
  const id = Number(req.params.id);
  const r = db.prepare('SELECT * FROM person_relationships WHERE id=?').get(id);
  if (!r) return res.status(404).json({ error: '关系不存在' });
  // 同时删除反向关系（双向同步）
  if (r.relation_type === 'father' || r.relation_type === 'mother') {
    db.prepare("DELETE FROM person_relationships WHERE person_a_id=? AND person_b_id=? AND relation_type='child' AND status='approved'").run(r.person_b_id, r.person_a_id);
  } else if (r.relation_type === 'child') {
    db.prepare("DELETE FROM person_relationships WHERE person_a_id=? AND person_b_id=? AND relation_type IN ('father','mother') AND status='approved'").run(r.person_b_id, r.person_a_id);
  } else if (r.relation_type === 'spouse' || r.relation_type === 'sibling') {
    db.prepare('DELETE FROM person_relationships WHERE person_a_id=? AND person_b_id=? AND relation_type=? AND status=\'approved\'').run(r.person_b_id, r.person_a_id, r.relation_type);
  }
  db.prepare('DELETE FROM person_relationships WHERE id=?').run(id);
  res.json({ ok: true });
});

module.exports = router;
