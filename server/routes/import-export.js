'use strict';
const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const ExcelJS = require('exceljs');
const { db } = require('../db/connection');
const { requireRole } = require('../middleware/auth');
const { logContribution } = require('../utils/helpers');
const config = require('../config');
const router = express.Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(config.STORAGE_DIR, 'generated'),
    filename: (req, file, cb) => cb(null, `import_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname)}`)
  }),
  limits: { fileSize: 20 * 1024 * 1024 }
});
if (!fs.existsSync(path.join(config.STORAGE_DIR, 'generated'))) fs.mkdirSync(path.join(config.STORAGE_DIR, 'generated'), { recursive: true });

// ---------------- 读取工作簿 ----------------
async function readSheet(filePath) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(filePath);
  const ws = wb.worksheets[0];
  const rows = [];
  ws.eachRow({ includeEmpty: false }, (row) => {
    const vals = [];
    row.eachCell({ includeEmpty: true }, (cell) => {
      let v = cell.value;
      if (v && v.text) v = v.text;
      if (v && v.result) v = v.result;
      vals.push(v == null ? '' : String(v).trim());
    });
    rows.push(vals);
  });
  return rows;
}

// ---------------- 字段映射 ----------------
const PERSON_HEADER_MAP = {
  '姓名': 'name', '别名': 'alias_name', '曾用名': 'alias_name', '字': 'courtesy_name', '号': 'art_name',
  '性别': 'gender', '出生日期': 'birth_date', '出生时间': 'birth_date', '逝世日期': 'death_date', '死亡日期': 'death_date',
  '出生地': 'birth_place', '逝世地': 'death_place', '死亡地': 'death_place', '是否在世': 'is_alive', '在世': 'is_alive',
  '世代': 'generation_no', '世系': 'generation_no', '第几世': 'generation_no', '字辈': 'generation_char', '辈分': 'generation_char',
  '房支': 'branch_name', '排行': 'sibling_order', '职业': 'occupation', '职业分类': 'occupation_category',
  '简介': 'bio', '生平': 'bio', '父亲': 'father', '父亲姓名': 'father', '母亲': 'mother', '母亲姓名': 'mother',
  '配偶': 'spouse', '配偶姓名': 'spouse', '备注': 'note', '头像': 'portrait', '身份': 'clan_identity', '教育': 'education'
};

function normalizePersons(headerRow, dataRows) {
  const map = {};
  headerRow.forEach((h, i) => {
    const key = PERSON_HEADER_MAP[String(h || '').trim()];
    if (key && !map[key]) map[key] = i;
  });
  const out = [];
  const errs = [];
  for (let ri = 0; ri < dataRows.length; ri++) {
    const r = dataRows[ri];
    if (!r.length || !r.every((c) => c === '')) {
      const name = map.name != null ? r[map.name] : '';
      if (!name) { errs.push(`第 ${ri + 2} 行：缺少姓名`); continue; }
      const row = {};
      for (const [k, idx] of Object.entries(map)) row[k] = r[idx] || null;
      out.push({ _line: ri + 2, ...row });
    }
  }
  return { rows: out, errors: errs };
}

const REL_HEADER_MAP = { '人物A': 'person_a', '人物A姓名': 'person_a', '人物1': 'person_a', '人物B': 'person_b', '人物B姓名': 'person_b', '人物2': 'person_b', '关系': 'relation', '关系类型': 'relation', '备注': 'note' };
function normalizeRelationships(headerRow, dataRows) {
  const map = {};
  headerRow.forEach((h, i) => { const k = REL_HEADER_MAP[String(h || '').trim()]; if (k && !map[k]) map[k] = i; });
  const out = []; const errs = [];
  for (let ri = 0; ri < dataRows.length; ri++) {
    const r = dataRows[ri];
    if (!r.length || !r.every((c) => c === '')) {
      const a = map.person_a != null ? r[map.person_a] : '';
      const b = map.person_b != null ? r[map.person_b] : '';
      const rel = map.relation != null ? r[map.relation] : '';
      if (!a || !b || !rel) { errs.push(`第 ${ri + 2} 行：人物A、人物B、关系均必填`); continue; }
      out.push({ _line: ri + 2, person_a: a, person_b: b, relation: rel, note: map.note != null ? r[map.note] : null });
    }
  }
  return { rows: out, errors: errs };
}

const EVENT_HEADER_MAP = { '标题': 'title', '事件名称': 'title', '名称': 'title', '日期': 'event_date', '时间': 'event_date', '年份': 'event_year', '地点': 'event_place', '类型': 'event_type', '事件类型': 'event_type', '描述': 'description', '详情': 'description', '来源': 'source_name', '可信度': 'credibility' };
function normalizeEvents(headerRow, dataRows) {
  const map = {};
  headerRow.forEach((h, i) => { const k = EVENT_HEADER_MAP[String(h || '').trim()]; if (k && !map[k]) map[k] = i; });
  const out = []; const errs = [];
  for (let ri = 0; ri < dataRows.length; ri++) {
    const r = dataRows[ri];
    if (!r.length || !r.every((c) => c === '')) {
      const title = map.title != null ? r[map.title] : '';
      if (!title) { errs.push(`第 ${ri + 2} 行：缺少标题`); continue; }
      const row = {};
      for (const [k, idx] of Object.entries(map)) row[k] = r[idx] || null;
      out.push({ _line: ri + 2, ...row });
    }
  }
  return { rows: out, errors: errs };
}

const NORMALIZERS = { persons: normalizePersons, relationships: normalizeRelationships, events: normalizeEvents };

// ---------------- 预览 ----------------
router.post('/import/preview', requireRole(2), upload.single('file'), async (req, res) => {
  try {
    const type = req.body.type || 'persons';
    if (!req.file) return res.status(400).json({ error: '请选择文件' });
    const norm = NORMALIZERS[type];
    if (!norm) return res.status(400).json({ error: '不支持的导入类型' });
    const rows = await readSheet(req.file.path);
    if (!rows.length) return res.status(400).json({ error: '文件为空' });
    const { rows: data, errors } = norm(rows[0], rows.slice(1));

    // 重复检测
    let duplicates = [];
    if (type === 'persons') {
      duplicates = data.map((d) => {
        const exist = db.prepare('SELECT id,name,generation_no FROM persons WHERE name=?').all(d.name);
        return { line: d._line, name: d.name, exists: exist.length > 0, existing: exist };
      }).filter((x) => x.exists);
    }
    res.json({ type, headers: rows[0], total: data.length, rows: data.slice(0, 200), errors, duplicates, source_file: req.file.originalname });
  } catch (e) {
    res.status(500).json({ error: `解析失败：${e.message}` });
  }
});

// ---------------- 确认导入 ----------------
router.post('/import/confirm', requireRole(2), (req, res) => {
  const { type, rows } = req.body || {};
  if (!rows || !rows.length) return res.status(400).json({ error: '没有数据' });
  const t = new Date().toISOString().slice(0, 19).replace('T', ' ');
  let inserted = 0; const fails = [];

  if (type === 'persons') {
    const insP = db.prepare(`INSERT INTO persons(family_id,name,alias_name,courtesy_name,art_name,gender,birth_date,death_date,birth_place,death_place,is_alive,portrait,bio,generation_no,generation_char,branch_id,sibling_order,occupation,occupation_category,education,clan_identity,note,source_id,created_by,updated_by,created_at,updated_at)
      VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const getBranch = db.prepare('SELECT id FROM branches WHERE name=?');
    const insBranch = db.prepare('INSERT INTO branches(family_id,name,sort_order) VALUES(1,?,99)');
    for (const d of rows) {
      try {
        let branchId = null;
        if (d.branch_name) { const b = getBranch.get(d.branch_name); branchId = b ? b.id : insBranch.run(d.branch_name).lastInsertRowid; }
        let genNo = d.generation_no ? Number(d.generation_no) : null;
        let genChar = d.generation_char || null;
        const pid = insP.run(d.name, d.alias_name || null, d.courtesy_name || null, d.art_name || null, d.gender || '男',
          d.birth_date || null, d.death_date || null, d.birth_place || null, d.death_place || null,
          d.is_alive === '否' ? 0 : 1, d.portrait || null, d.bio || null, genNo, genChar, branchId,
          d.sibling_order ? Number(d.sibling_order) : null, d.occupation || null, d.occupation_category || null,
          d.education || null, d.clan_identity || null, d.note || null, null, req.user.id, req.user.id, t, t).lastInsertRowid;
        // 关系：父亲/母亲/配偶（按姓名）
        const findByName = db.prepare('SELECT id FROM persons WHERE name=? ORDER BY id LIMIT 1');
        const insRel = db.prepare('INSERT OR IGNORE INTO person_relationships(family_id,person_a_id,relation_type,relation_label,person_b_id,status,created_by,updated_by,created_at,updated_at) VALUES(1,?,?,?,?,?,?,?,?,?)');
        const link = (aId, type, label, bId) => { if (aId && bId) { insRel.run(aId, type, label, bId, 'approved', req.user.id, req.user.id, t, t); } };
        if (d.father) { const f = findByName.get(d.father); if (f) { link(f.id, 'father', '父亲', pid); link(pid, 'child', '子女', f.id); } }
        if (d.mother) { const m = findByName.get(d.mother); if (m) { link(m.id, 'mother', '母亲', pid); link(pid, 'child', '子女', m.id); } }
        if (d.spouse) { const s = findByName.get(d.spouse); if (s) { link(s.id, 'spouse', '配偶', pid); link(pid, 'spouse', '配偶', s.id); } }
        inserted++;
      } catch (e) { fails.push({ name: d.name, error: e.message }); }
    }
  } else if (type === 'relationships') {
    const findByName = db.prepare('SELECT id FROM persons WHERE name=? ORDER BY id LIMIT 1');
    const insRel = db.prepare('INSERT OR IGNORE INTO person_relationships(family_id,person_a_id,relation_type,relation_label,person_b_id,note,status,created_by,updated_by,created_at,updated_at) VALUES(1,?,?,?,?,?,?,?,?,?,?)');
    for (const d of rows) {
      const a = findByName.get(d.person_a); const b = findByName.get(d.person_b);
      if (!a || !b) { fails.push({ line: d._line, error: `找不到人物：${!a ? d.person_a : d.person_b}` }); continue; }
      const label = d.relation;
      const typeMap = { '父亲': 'father', '母亲': 'mother', '配偶': 'spouse', '夫妻': 'spouse', '兄弟姐妹': 'sibling', '兄弟': 'sibling', '姐妹': 'sibling', '子女': 'child', '儿子': 'child', '女儿': 'child', '继父': 'stepfather', '继母': 'stepmother' };
      const relType = typeMap[label] || 'custom';
      try {
        insRel.run(a.id, relType, label, b.id, d.note || null, 'approved', req.user.id, req.user.id, t, t);
        const inv = relType === 'spouse' || relType === 'sibling' ? relType : relType === 'father' ? 'child' : relType === 'mother' ? 'child' : relType === 'child' ? 'father' : 'custom';
        const invLabel = relType === 'spouse' ? '配偶' : relType === 'sibling' ? '兄弟姐妹' : relType === 'father' || relType === 'mother' ? '子女' : relType === 'child' ? '父母' : label;
        insRel.run(b.id, inv, invLabel, a.id, d.note || null, 'approved', req.user.id, req.user.id, t, t);
        inserted++;
      } catch (e) { fails.push({ line: d._line, error: e.message }); }
    }
  } else if (type === 'events') {
    const insE = db.prepare('INSERT INTO family_events(family_id,title,event_date,event_year,event_place,event_type,description,source_id,credibility,status,created_by,updated_by,created_at,updated_at) VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    const srcById = (name) => { if (!name) return null; const s = db.prepare('SELECT id FROM data_sources WHERE name=?').get(name); return s ? s.id : null; };
    for (const d of rows) {
      try {
        const year = d.event_year ? Number(d.event_year) : (d.event_date ? Number(String(d.event_date).slice(0, 4)) : null);
        insE.run(d.title, d.event_date || null, year, d.event_place || null, d.event_type || '其他', d.description || null, srcById(d.source_name), d.credibility || '待确认', 'approved', req.user.id, req.user.id, t, t);
        inserted++;
      } catch (e) { fails.push({ line: d._line, error: e.message }); }
    }
  }

  logContribution({ user: req.user, action: '导入', entity_type: type, entity_id: null, detail: `批量导入 ${type} ${inserted} 条` });
  res.json({ inserted, failed: fails.length, fails });
});

// ---------------- 导出 ----------------
function buildWorkbook(sheetName, headers, rows) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName, { views: [{ rightToLeft: false }] });
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4EAD8' } };
  for (const r of rows) ws.addRow(r);
  ws.columns.forEach((c, i) => { c.width = Math.max(10, Math.min(40, (headers[i] || '').length * 2 + 4)); });
  return wb;
}

router.get('/export/:kind', requireRole(1), async (req, res) => {
  const kind = req.params.kind;
  let headers = [], rows = [], filename = 'export.xlsx';
  if (kind === 'persons') {
    headers = ['姓名', '别名', '字', '号', '性别', '出生日期', '逝世日期', '出生地', '逝世地', '世代', '字辈', '房支', '排行', '职业', '职业分类', '简介', '是否在世'];
    rows = db.prepare(`SELECT p.name,p.alias_name,p.courtesy_name,p.art_name,p.gender,p.birth_date,p.death_date,p.birth_place,p.death_place,p.generation_no,p.generation_char,b.name AS branch_name,p.sibling_order,p.occupation,p.occupation_category,p.bio,p.is_alive
      FROM persons p LEFT JOIN branches b ON b.id=p.branch_id WHERE p.status='approved' ORDER BY p.generation_no IS NULL, p.generation_no, p.id`).all()
      .map((r) => [r.name, r.alias_name, r.courtesy_name, r.art_name, r.gender, r.birth_date, r.death_date, r.birth_place, r.death_place, r.generation_no, r.generation_char, r.branch_name, r.sibling_order, r.occupation, r.occupation_category, r.bio, r.is_alive ? '是' : '否']);
    filename = '家族人物.xlsx';
  } else if (kind === 'relationships') {
    headers = ['人物A', '关系', '人物B', '备注'];
    rows = db.prepare('SELECT a.name a, pr.relation_label, b.name b, pr.note FROM person_relationships pr JOIN persons a ON a.id=pr.person_a_id JOIN persons b ON b.id=pr.person_b_id WHERE pr.status=\'approved\'').all().map((r) => [r.a, r.relation_label, r.b, r.note]);
    filename = '人物关系.xlsx';
  } else if (kind === 'events') {
    headers = ['标题', '日期', '年份', '地点', '类型', '描述', '可信度'];
    rows = db.prepare('SELECT title,event_date,event_year,event_place,event_type,description,credibility FROM family_events WHERE status=\'approved\' ORDER BY event_year IS NULL,event_year').all().map((r) => [r.title, r.event_date, r.event_year, r.event_place, r.event_type, r.description, r.credibility]);
    filename = '家族事件.xlsx';
  } else if (kind === 'generations') {
    headers = ['世代', '字辈', '人物数'];
    rows = db.prepare(`SELECT g.no, g.char, COUNT(p.id) FROM generations g LEFT JOIN persons p ON p.generation_no=g.no GROUP BY g.id ORDER BY g.no`).all().map((r) => [r.no, r.char, r['COUNT(p.id)']]);
    filename = '字辈.xlsx';
  } else if (kind === 'cemeteries') {
    headers = ['墓地名称', '墓区', '墓位', '地址', '安葬人', '安葬时间'];
    rows = db.prepare(`SELECT c.name,c.area,c.plot,c.address,p.name AS person_name,c.buried_date FROM cemeteries c LEFT JOIN persons p ON p.id=c.person_id ORDER BY c.id`).all().map((r) => [r.name, r.area, r.plot, r.address, r.person_name, r.buried_date]);
    filename = '墓地.xlsx';
  } else {
    return res.status(400).json({ error: '不支持的导出类型' });
  }
  const wb = buildWorkbook(kind, headers, rows);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=${encodeURIComponent(filename)}`);
  await wb.xlsx.write(res);
  res.end();
});

module.exports = router;
