'use strict';
/**
 * 演示种子数据：虚构「张氏家族」
 * - 6 世 / 3 房支 / 30+ 人物 / 关系 / 事件 / 地点 / 迁徙 / 照片 / 文献 / 故事 / 墓地 / 逝者
 * 所有数据均为虚构，不包含真实个人隐私。
 * 可重复执行：先清空演示内容表再插入。
 */
const fs = require('fs');
const path = require('path');
const { db } = require('./connection');
const config = require('../config');

const P = (s) => path.join(config.STORAGE_DIR, s);
for (const sub of ['portraits', 'images', 'documents', 'graves']) {
  if (!fs.existsSync(P(sub))) fs.mkdirSync(P(sub), { recursive: true });
}

// ---------------- SVG 占位图生成 ----------------
const SEALS = ['#8a5a3b', '#6b4a2b', '#5a6b4a', '#7a5a6b', '#4a5a6b', '#6b4a4a'];
let sealIdx = 0;
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function makePhoto(file, title, sub, color) {
  const c = color || '#a38a6a';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="#efe6d8"/>
</linearGradient></defs>
<rect width="800" height="520" fill="url(#g)"/>
<rect x="20" y="20" width="760" height="480" fill="none" stroke="#fdf9f0" stroke-width="6" opacity="0.8"/>
<circle cx="660" cy="120" r="60" fill="#fdf9f0" opacity="0.25"/>
<text x="400" y="250" font-family="KaiTi,STKaiti,SimSun,serif" font-size="44" fill="#3a2c1d" text-anchor="middle">${esc(title)}</text>
<text x="400" y="320" font-family="SimSun,serif" font-size="26" fill="#5a4a34" text-anchor="middle">${esc(sub || '家族档案')}</text>
</svg>`;
  fs.writeFileSync(P(file), svg);
  return '/uploads/' + file.replace(/\\/g, '/');
}

function makePortrait(file, name, years, gender) {
  const base = gender === '女' ? '#9a7b8a' : '#7a6a55';
  const c = SEALS[sealIdx++ % SEALS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="600" viewBox="0 0 480 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#f4ead8"/><stop offset="1" stop-color="${base}"/>
</linearGradient></defs>
<rect width="480" height="600" fill="url(#g)"/>
<circle cx="240" cy="230" r="95" fill="#e8d9c0" stroke="#fdf9f0" stroke-width="6"/>
<circle cx="240" cy="230" r="72" fill="#d9c4a4"/>
<rect x="185" y="330" width="110" height="150" rx="30" fill="#d9c4a4" stroke="#fdf9f0" stroke-width="6"/>
<text x="240" y="470" font-family="KaiTi,STKaiti,SimSun,serif" font-size="46" fill="#3a2c1d" text-anchor="middle">${esc(name)}</text>
<text x="240" y="520" font-family="SimSun,serif" font-size="24" fill="#5a4a34" text-anchor="middle">${esc(years || '')}</text>
<rect x="330" y="80" width="70" height="70" fill="${c}" opacity="0.85"/>
<text x="365" y="127" font-family="KaiTi,serif" font-size="34" fill="#fdf9f0" text-anchor="middle">张</text>
</svg>`;
  fs.writeFileSync(P(file), svg);
  return '/uploads/' + file.replace(/\\/g, '/');
}

function makeDoc(file, content) {
  fs.writeFileSync(P('documents/' + file), content, 'utf8');
  return '/uploads/documents/' + file;
}

// ---------------- 清空演示数据 ----------------
const clearTables = [
  'memorial_messages', 'grave_photos', 'cemeteries', 'memorials',
  'achievements', 'life_events', 'entity_links', 'person_relationships', 'persons',
  'oral_histories', 'stories', 'documents', 'photos', 'videos', 'audios', 'family_objects',
  'family_rules', 'family_traditions', 'generations', 'generation_poems',
  'branches', 'migration_records', 'family_events', 'eras', 'locations',
  'family_houses', 'heritage_sites'
];
for (const t of clearTables) db.exec(`DELETE FROM ${t}`);
for (const t of clearTables) db.exec(`DELETE FROM sqlite_sequence WHERE name='${t}'`);

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
const t = now();

// ---------------- 字辈诗与世代 ----------------
const poemId = db.prepare('INSERT INTO generation_poems(family_id,name,content,explanation,source,created_at) VALUES(?,?,?,?,?,?)')
  .run(1, '张氏字辈诗', '德仁义礼智信，忠孝永传家。诗书承祖训，继世自荣华。',
    '张氏自第十世起沿用字辈，德字辈为始祖。', '族谱·光绪三十四年修', t).lastInsertRowid;

const genChars = [
  [1, '始祖', '德'], [2, '第二代', '仁'], [3, '第三代', '义'],
  [4, '第四代', '礼'], [5, '第五代', '智'], [6, '第六代', '信']
];
const genIds = {};
const insGen = db.prepare('INSERT INTO generations(family_id,no,label,char,char_explanation,poem_id,created_at) VALUES(1,?,?,?,?,?,?)');
for (const [no, label, ch] of genChars) {
  const r = insGen.run(no, label, ch, `${ch}字辈，第${no}世`, poemId, t);
  genIds[no] = r.lastInsertRowid;
}

// ---------------- 房支 ----------------
const insBranch = db.prepare("INSERT INTO branches(family_id,name,description,sort_order,created_at) VALUES(1,?,?,?,?)");
const branchIds = {};
for (const [name, desc, sort] of [
  ['长房', '始祖张德厚长子张仁广一支。', 1],
  ['二房', '始祖张德厚次子张仁广传至张义正一支。', 2],
  ['三房', '始祖张德厚三子一支。', 3]
]) {
  branchIds[name] = insBranch.run(name, desc, sort, t).lastInsertRowid;
}

// ---------------- 人物 ----------------
const persons = [];
function addPerson(o) {
  const r = db.prepare(`INSERT INTO persons(
    family_id,name,alias_name,courtesy_name,art_name,gender,birth_date,death_date,
    birth_place,death_place,is_alive,portrait,bio,generation_id,generation_no,generation_char,
    branch_id,sibling_order,clan_identity,occupation,occupation_category,education,phone,id_card,address,
    is_ancestor,is_deceased,privacy,note,source_id,created_at) VALUES(
    1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const res = r.run(
    o.name, o.alias || null, o.courtesy || null, o.art || null, o.gender,
    o.birth || null, o.death || null, o.birthPlace || null, o.deathPlace || null,
    o.alive === false ? 0 : 1, o.portrait || null, o.bio || null,
    o.gen ? genIds[o.gen] : null, o.gen || null, o.char || null,
    o.branch ? branchIds[o.branch] : null, o.order || null, o.identity || null,
    o.occupation || null, o.occCat || null, o.education || null,
    o.phone || null, o.idCard || null, o.address || null,
    o.ancestor ? 1 : 0, o.deceased ? 1 : 0, o.privacy ?? 0, o.note || null,
    o.sourceId || null, t);
  o.id = res.lastInsertRowid;
  persons.push(o);
  return o;
}

// 第1世 德字辈
const dehou = addPerson({ name: '张德厚', courtesy: '厚庵', gender: '男', birth: '1900-03-15', death: '1978-11-02', birthPlace: '山西洪洞县大槐树', deathPlace: '四川成都', alive: false, deceased: true, ancestor: true, gen: 1, char: '德', bio: '张氏入川始祖。自幼读私塾，通晓文墨，为人忠厚，乐善好施。1945年率全家南迁入川，奠定了张氏在成都的基业。', occupation: '私塾先生', occCat: '其他', sourceId: 1, portrait: makePortrait('portraits/dehou.svg', '张德厚', '1900—1978', '男') });
const xiulan = addPerson({ name: '陈秀兰', gender: '女', birth: '1904-08-20', death: '1986-04-15', birthPlace: '山西洪洞县', deathPlace: '四川成都', alive: false, deceased: true, gen: 1, bio: '张德厚之妻。勤俭持家，贤良淑德，随夫迁徙入川。', occupation: '家庭主妇', occCat: '其他', sourceId: 1, portrait: makePortrait('portraits/xiulan.svg', '陈秀兰', '1904—1986', '女') });

// 第2世 仁字辈
const renguang = addPerson({ name: '张仁广', courtesy: '仁甫', gender: '男', birth: '1924-06-20', death: '1998-05-16', birthPlace: '山西洪洞县', deathPlace: '四川成都', alive: false, deceased: true, gen: 2, char: '仁', branch: '长房', order: 1, identity: '长房传人', bio: '张德厚长子。入川后协助父亲经营木器作坊，勤劳踏实，育有三子，家族由此分作三房。', occupation: '木匠', occCat: '其他', sourceId: 1, portrait: makePortrait('portraits/renguang.svg', '张仁广', '1924—1998', '男') });
const xiuying = addPerson({ name: '李秀英', gender: '女', birth: '1928-02-10', death: '2005-09-30', alive: false, deceased: true, gen: 2, branch: '长房', bio: '张仁广之妻。', occupation: '家庭主妇', occCat: '其他', sourceId: 1 });

// 第3世 义字辈
const yikuan = addPerson({ name: '张义宽', courtesy: '义存', gender: '男', birth: '1949-08-12', death: '2019-04-06', birthPlace: '四川成都', deathPlace: '四川成都', alive: false, deceased: true, gen: 3, char: '义', branch: '长房', order: 1, identity: '长房传人', bio: '张仁广长子，长房传人。改革开放后创办张氏木器厂，带动家族多人就业，热心宗族事务，1995年主持重修宗祠。', occupation: '企业家', occCat: '企业家', education: '高中', sourceId: 1, portrait: makePortrait('portraits/yikuan.svg', '张义宽', '1949—2019', '男') });
const huilan = addPerson({ name: '王慧兰', gender: '女', birth: '1952-03-08', alive: true, gen: 3, branch: '长房', bio: '张义宽之妻。', occupation: '小学教师', occCat: '教师', sourceId: 2 });
const yizheng = addPerson({ name: '张义正', gender: '男', birth: '1952-11-25', alive: true, gen: 3, char: '义', branch: '二房', order: 2, identity: '二房传人', bio: '张仁广次子，二房传人。长期从事医务工作，退休后致力于收集整理家族口述历史。', occupation: '医生', occCat: '医生', education: '大学', sourceId: 1 });
const guifang = addPerson({ name: '刘桂芳', gender: '女', birth: '1955-07-19', alive: true, gen: 3, branch: '二房', bio: '张义正之妻。', occupation: '护士', occCat: '其他' });
const yili = addPerson({ name: '张义礼', gender: '男', birth: '1955-01-30', alive: true, gen: 3, char: '义', branch: '三房', order: 3, identity: '三房传人', bio: '张仁广三子，三房传人。大学毕业后从事工程技术工作。', occupation: '工程师', occCat: '工程师', education: '大学', sourceId: 1 });

// 第4世 礼字辈
const licheng = addPerson({ name: '张礼成', gender: '男', birth: '1974-04-18', alive: true, gen: 4, char: '礼', branch: '长房', order: 1, identity: '长房长子', bio: '张义宽长子。接掌家族木器产业，推动企业转型。', occupation: '企业家', occCat: '企业家', sourceId: 1 });
const shuzhen = addPerson({ name: '赵淑珍', gender: '女', birth: '1975-06-12', alive: true, gen: 4, branch: '长房', bio: '张礼成之妻。', occupation: '会计', occCat: '其他' });
const lihe = addPerson({ name: '张礼和', gender: '男', birth: '1976-09-02', alive: true, gen: 4, char: '礼', branch: '长房', order: 2, bio: '张义宽次子。中学教师。', occupation: '教师', occCat: '教师', education: '大学', sourceId: 1 });
const lian = addPerson({ name: '张礼安', gender: '男', birth: '1978-01-11', alive: true, gen: 4, char: '礼', branch: '二房', order: 1, bio: '张义正长子。公务员。', occupation: '公务员', occCat: '公务员', sourceId: 1 });
const lishun = addPerson({ name: '张礼顺', gender: '男', birth: '1980-05-24', alive: true, gen: 4, char: '礼', branch: '二房', order: 2, bio: '张义正次子。工程师。', occupation: '工程师', occCat: '工程师', sourceId: 1 });
const guiying = addPerson({ name: '孙桂英', gender: '女', birth: '1981-12-03', alive: true, gen: 4, branch: '二房', bio: '张礼顺之妻。', occupation: '医生', occCat: '医生' });
const liquan = addPerson({ name: '张礼全', gender: '男', birth: '1982-10-08', alive: true, gen: 4, char: '礼', branch: '三房', order: 1, bio: '张义礼长子。科研工作者。', occupation: '科研人员', occCat: '科研人员', education: '博士', sourceId: 1 });

// 第5世 智字辈
const zhiming = addPerson({ name: '张智明', gender: '男', birth: '1999-03-27', alive: true, gen: 5, char: '智', branch: '长房', order: 1, bio: '张礼成长子。程序员，家族网站主要建设者。', occupation: '软件工程师', occCat: '工程师', education: '大学', phone: '13800138001', idCard: '5101**********0038', address: '成都市锦江区', privacy: 1, sourceId: 2 });
const yumei = addPerson({ name: '周玉梅', gender: '女', birth: '2000-08-08', alive: true, gen: 5, branch: '长房', bio: '张智明之妻。', occupation: '教师', occCat: '教师' });
const zhiyong = addPerson({ name: '张智勇', gender: '男', birth: '2001-08-15', alive: true, gen: 5, char: '智', branch: '长房', order: 2, bio: '张礼成次子。医生。', occupation: '医生', occCat: '医生', sourceId: 1 });
const xiaohua = addPerson({ name: '杨晓华', gender: '女', birth: '2002-01-01', alive: true, gen: 5, branch: '长房', bio: '张智勇之妻。' });
const zhiyuan = addPerson({ name: '张智远', gender: '男', birth: '1996-11-30', death: '2020-12-19', birthPlace: '四川成都', deathPlace: '四川成都', alive: false, deceased: true, gen: 5, char: '智', branch: '长房', order: 3, bio: '张礼和之子，英年早逝。生前热心家族事务，协助整理族谱资料。', occupation: '设计师', occCat: '其他', sourceId: 1 });
const zhicheng = addPerson({ name: '张智诚', gender: '男', birth: '2002-04-09', alive: true, gen: 5, char: '智', branch: '二房', order: 1, bio: '张礼安之子。公务员。', occupation: '公务员', occCat: '公务员' });
const zhiwen = addPerson({ name: '张智文', gender: '男', birth: '2004-07-21', alive: true, gen: 5, char: '智', branch: '二房', order: 1, bio: '张礼顺长子。企业职员。', occupation: '企业职员', occCat: '其他' });
const lihua = addPerson({ name: '吴丽华', gender: '女', birth: '2004-10-25', alive: true, gen: 5, branch: '二房', bio: '张智文之妻。' });
const zhijie = addPerson({ name: '张智洁', gender: '女', birth: '2006-01-16', alive: true, gen: 5, char: '智', branch: '二房', order: 2, bio: '张礼顺之女。在校大学生。', occupation: '学生', occCat: '其他' });
const zhixian = addPerson({ name: '张智贤', gender: '男', birth: '2008-09-05', alive: true, gen: 5, char: '智', branch: '二房', order: 2, bio: '张礼安次子。在校学生。' });
const zhixin = addPerson({ name: '张智新', gender: '男', birth: '2010-02-14', alive: true, gen: 5, char: '智', branch: '三房', order: 1, bio: '张礼全之子。在校学生。' });

// 第6世 信字辈
const xinhong = addPerson({ name: '张信鸿', gender: '男', birth: '2022-05-01', alive: true, gen: 6, char: '信', branch: '长房', order: 1, bio: '张智明之子。' });
const xinze = addPerson({ name: '张信泽', gender: '男', birth: '2023-09-14', alive: true, gen: 6, char: '信', branch: '长房', order: 1, bio: '张智勇之子。' });
const xinfang = addPerson({ name: '张信芳', gender: '女', birth: '2025-03-08', alive: true, gen: 6, char: '信', branch: '二房', order: 1, bio: '张智文之女。' });
const xinting = addPerson({ name: '张信婷', gender: '女', birth: '2026-07-22', alive: true, gen: 6, char: '信', branch: '二房', order: 2, bio: '张智文之女。' });

const byName = {};
for (const p of persons) byName[p.name] = p;

// ---------------- 关系 ----------------
const insRel = db.prepare('INSERT INTO person_relationships(family_id,person_a_id,relation_type,relation_label,person_b_id,created_at) VALUES(1,?,?,?,?,?)');
const rel = (a, type, label, b) => {
  if (!byName[a] || !byName[b]) { console.error('missing person', a, b); return; }
  insRel.run(byName[a].id, type, label, byName[b].id, t);
};
// 夫妻
for (const [a, b] of [['张德厚', '陈秀兰'], ['张仁广', '李秀英'], ['张义宽', '王慧兰'], ['张义正', '刘桂芳'], ['张礼成', '赵淑珍'], ['张礼顺', '孙桂英'], ['张智明', '周玉梅'], ['张智勇', '杨晓华'], ['张智文', '吴丽华']]) {
  rel(a, 'spouse', '配偶', b); rel(b, 'spouse', '配偶', a);
}
// 父母子女
const childRel = [
  ['张德厚', '张仁广'], ['陈秀兰', '张仁广'],
  ['张仁广', '张义宽'], ['李秀英', '张义宽'],
  ['张仁广', '张义正'], ['李秀英', '张义正'],
  ['张仁广', '张义礼'], ['李秀英', '张义礼'],
  ['张义宽', '张礼成'], ['王慧兰', '张礼成'],
  ['张义宽', '张礼和'], ['王慧兰', '张礼和'],
  ['张义正', '张礼安'], ['刘桂芳', '张礼安'],
  ['张义正', '张礼顺'], ['刘桂芳', '张礼顺'],
  ['张义礼', '张礼全'],
  ['张礼成', '张智明'], ['赵淑珍', '张智明'],
  ['张礼成', '张智勇'], ['赵淑珍', '张智勇'],
  ['张礼和', '张智远'],
  ['张礼安', '张智诚'], ['张礼安', '张智贤'],
  ['张礼顺', '张智文'], ['孙桂英', '张智文'],
  ['张礼顺', '张智洁'], ['孙桂英', '张智洁'],
  ['张礼全', '张智新'],
  ['张智明', '张信鸿'], ['周玉梅', '张信鸿'],
  ['张智勇', '张信泽'], ['杨晓华', '张信泽'],
  ['张智文', '张信芳'], ['吴丽华', '张信芳'],
  ['张智文', '张信婷'], ['吴丽华', '张信婷']
];
for (const [a, b] of childRel) { rel(a, 'father', '父亲', b); rel(b, 'child', '子女', a); }
// 兄弟姊妹
const siblingGroups = [
  ['张义宽', '张义正', '张义礼'],
  ['张礼成', '张礼和'], ['张礼安', '张礼顺'],
  ['张智明', '张智勇', '张智远'],
  ['张智诚', '张智贤'], ['张智文', '张智洁'],
  ['张信芳', '张信婷']
];
for (const g of siblingGroups) {
  for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
    rel(g[i], 'sibling', '兄弟姐妹', g[j]); rel(g[j], 'sibling', '兄弟姐妹', g[i]);
  }
}

// ---------------- 信息来源映射 ----------------
const srcNames = { 族谱: 1, 官方档案: 2, 家族成员口述: 3, 照片: 4, 墓碑: 5, 家书: 6, 网络资料: 7, 其他: 8 };
const S = (n) => srcNames[n] || null;

// ---------------- 地点 ----------------
const insLoc = db.prepare('INSERT INTO locations(family_id,name,category,address,lat,lng,description,created_at) VALUES(1,?,?,?,?,?,?,?)');
const locIds = {};
const locRows = [
  ['山西洪洞大槐树', '祖籍', '山西省洪洞县大槐树镇', 36.2518, 111.6750, '张氏入川前祖籍地。'],
  ['张氏老宅', '老宅', '成都市青羊区文殊院街 38 号', 30.6740, 104.0710, '1960年修建的张氏祖宅，庭院中有水井与百年银杏。'],
  ['张氏宗祠', '祠堂', '成都市龙泉驿区山泉镇', 30.5560, 104.2740, '1995年重修的张氏宗祠，供奉列祖列宗牌位。'],
  ['张氏木器厂旧址', '企业旧址', '成都市金牛区西华大道', 30.7160, 104.0450, '1980年张义宽创办的家族企业旧址。'],
  ['张氏祖坟', '墓地', '成都市凤凰山麓', 30.7820, 104.0960, '始祖张德厚与张仁广安葬地。'],
  ['成都北郊公墓', '墓地', '成都市新都区石板滩', 30.8230, 104.2030, '张义宽、张智远安葬地。']
];
for (const [name, cat, addr, lat, lng, desc] of locRows) {
  locIds[name] = insLoc.run(name, cat, addr, lat, lng, desc, t).lastInsertRowid;
}

// ---------------- 时代 ----------------
const insEra = db.prepare('INSERT INTO eras(family_id,title,start_year,end_year,description,sort_order,created_at) VALUES(1,?,?,?,?,?,?)');
const eraIds = {};
for (const [title, s, e, desc, sort] of [
  ['家族形成时期', 1900, 1944, '始祖张德厚生于山西洪洞，耕读传家。', 1],
  ['迁徙时期', 1945, 1959, '1945年举家南迁入川，在成都扎根立足。', 2],
  ['发展时期', 1960, 1999, '修建祖宅、创办木器厂，家族分三房。', 3],
  ['现代时期', 2000, 2023, '族人多向城市与各行业发展，宗亲联系密切。', 4],
  ['数字传承时期', 2024, 2100, '建立家族数字档案馆，传承家族记忆。', 5]
]) {
  eraIds[title] = insEra.run(title, s, e, desc, sort, t).lastInsertRowid;
}

// ---------------- 家族事件 ----------------
const insEvent = db.prepare(`INSERT INTO family_events(family_id,title,event_date,event_year,event_place,location_id,event_type,era_id,description,source_id,credibility,created_at) VALUES(1,?,?,?,?,?,?,?,?,?,?,?)`);
const events = [];
function ev({ title, date, year, place, loc, type, era, desc, src, cred = '已确认' }) {
  const r = insEvent.run(title, date, year, place, loc ? locIds[loc] : null, type, era ? eraIds[era] : null, desc, S(src), cred, t);
  events.push(r.lastInsertRowid);
  return r.lastInsertRowid;
}
ev({ title: '始祖张德厚出生', date: '1900-03-15', year: 1900, place: '山西洪洞', loc: '山西洪洞大槐树', type: '出生', era: '家族形成时期', desc: '张氏始祖张德厚生于山西洪洞大槐树。', src: '族谱' });
ev({ title: '张仁广出生', date: '1924-06-20', year: 1924, place: '山西洪洞', loc: '山西洪洞大槐树', type: '出生', era: '家族形成时期', desc: '始祖长子张仁广出生。', src: '族谱' });
ev({ title: '张德厚举家南迁入川', date: '1945-03-01', year: 1945, place: '成都', loc: '张氏老宅', type: '迁徙', era: '迁徙时期', desc: '为躲避战乱、寻求生计，张德厚率全家自山西洪洞迁往四川成都。', src: '家族成员口述', cred: '基本可信' });
ev({ title: '张氏分为三房', date: '1952-01-01', year: 1952, place: '成都', type: '家族分支', era: '迁徙时期', desc: '张仁广三子成年，家族正式分为长房、二房、三房。', src: '族谱' });
ev({ title: '修建张氏老宅', date: '1960-10-01', year: 1960, place: '成都青羊区', loc: '张氏老宅', type: '建房', era: '发展时期', desc: '在文殊院街修建祖宅，院内有水井与银杏。', src: '家族成员口述' });
ev({ title: '张德厚逝世', date: '1978-11-02', year: 1978, place: '成都', type: '死亡', era: '发展时期', desc: '始祖张德厚于成都安详辞世，享年七十八岁。', src: '墓碑' });
ev({ title: '张义宽创办张氏木器厂', date: '1980-05-20', year: 1980, place: '成都金牛区', loc: '张氏木器厂旧址', type: '创业', era: '发展时期', desc: '改革开放后，张义宽创办张氏木器厂，家族多人就业。', src: '家族成员口述' });
ev({ title: '重修张氏宗祠', date: '1995-10-01', year: 1995, place: '成都龙泉驿', loc: '张氏宗祠', type: '建祠', era: '发展时期', desc: '张义宽主持重修张氏宗祠。', src: '家族成员口述' });
ev({ title: '张仁广逝世', date: '1998-05-16', year: 1998, place: '成都', type: '死亡', era: '发展时期', desc: '张仁广于成都逝世，享年七十四岁。', src: '墓碑' });
ev({ title: '首届张氏家族大会', date: '2005-10-02', year: 2005, place: '成都', type: '家族聚会', era: '现代时期', desc: '百余名族人在成都举行首届家族大会。', src: '家族成员口述' });
ev({ title: '张义宽逝世', date: '2019-04-06', year: 2019, place: '成都', type: '死亡', era: '现代时期', desc: '长房传人张义宽逝世，享年七十岁。', src: '墓碑' });
ev({ title: '张智远逝世', date: '2020-12-19', year: 2020, place: '成都', type: '死亡', era: '现代时期', desc: '张智远因病逝世。', src: '墓碑' });
ev({ title: '建成家族数字档案馆', date: '2024-09-09', year: 2024, place: '线上', type: '其他', era: '数字传承时期', desc: '张氏家族历史纪念馆网站上线，开始系统整理家族档案。', src: '其他' });

// ---------------- 迁徙记录 ----------------
const insMig = db.prepare('INSERT INTO migration_records(family_id,title,from_place,from_location_id,to_place,to_location_id,migrate_date,migrate_year,reason,background,description,created_at) VALUES(1,?,?,?,?,?,?,?,?,?,?,?)');
insMig.run('山西洪洞 → 四川成都', '山西洪洞大槐树', locIds['山西洪洞大槐树'], '四川成都', locIds['张氏老宅'], '1945-03-01', 1945, '躲避战乱、寻求生计', '抗日战争末期，中原动荡。', '张德厚率全家南迁入川，历时月余，定居成都。', t);
insMig.run('成都 → 上海', '四川成都', locIds['张氏老宅'], '上海', null, '1978-10-01', 1978, '求学与发展', '改革开放后人口流动放开。', '部分家族成员迁往上海求学发展。', t);

// ---------------- 故居 / 遗迹 ----------------
const insHouse = db.prepare('INSERT INTO family_houses(family_id,name,address,lat,lng,built_time,history,residents,photo,created_at) VALUES(1,?,?,?,?,?,?,?,?,?)');
const houseId = insHouse.run('张氏老宅', '成都市青羊区文殊院街 38 号', 30.6740, 104.0710, '1960年', '祖宅由张仁广主持修建，见证家族两代人的成长，庭院水井与银杏至今犹在。', '张德厚、陈秀兰、张仁广、李秀英等', '/uploads/images/house.svg', t).lastInsertRowid;

const insSite = db.prepare('INSERT INTO heritage_sites(family_id,name,category,address,lat,lng,era,description,photo,created_at) VALUES(1,?,?,?,?,?,?,?,?,?)');
insSite.run('张氏宗祠', '宗祠', '成都市龙泉驿区山泉镇', 30.5560, 104.2740, '1995年重修', '供奉张氏历代祖先牌位，每年清明在此举行祭祖仪式。', '/uploads/images/ancestral.svg', t);
insSite.run('祖宅水井', '老井', '成都市青羊区文殊院街 38 号', 30.6740, 104.0711, '1960年', '老宅院中水井，井水清冽，曾是全家的生活水源。', null, t);
insSite.run('庭院古银杏', '古树', '成都市青羊区文殊院街 38 号', 30.6741, 104.0709, '1960年', '祖宅庭院中百年银杏，秋天满树金黄。', null, t);
insSite.run('张氏木器厂旧址', '企业旧址', '成都市金牛区西华大道', 30.7160, 104.0450, '1980年', '张氏木器厂旧址，现为张氏家族产业纪念馆规划用地。', null, t);

// ---------------- 照片 ----------------
const insPhoto = db.prepare('INSERT INTO photos(family_id,title,file_path,date,place,photographer,description,source,created_at) VALUES(1,?,?,?,?,?,?,?,?)');
const photoIds = {};
function photo(title, file, date, place, desc, persons, src) {
  const fp = makePhoto(file, title, date ? date + ' · ' + (place || '') : place, undefined);
  const r = insPhoto.run(title, fp, date, place, null, desc, src || '家族档案', t);
  photoIds[title] = r.lastInsertRowid;
  if (persons) for (const n of persons) {
    const p = byName[n];
    if (p) db.prepare('INSERT INTO entity_links(from_type,from_id,to_type,to_id,role,created_at) VALUES(?,?,?,?,?,?)').run('photo', r.lastInsertRowid, 'person', p.id, '人物', t);
  }
}
photo('始祖与祖母合影', 'images/photo1.svg', '1948-03-01', '山西洪洞', '张德厚与陈秀兰入川前的合影。', ['张德厚', '陈秀兰'], '照片');
photo('张氏老宅全景', 'images/photo2.svg', '1965-08-01', '成都', '老宅修建后的全家福。', ['张仁广', '张义宽'], '照片');
photo('张氏木器厂开业', 'images/photo3.svg', '1980-05-20', '成都', '木器厂开业庆典。', ['张义宽'], '照片');
photo('1985年家族全家福', 'images/photo4.svg', '1985-02-16', '成都', '春节全家福。', ['张德厚', '张仁广', '张义宽', '张义正', '张义礼'], '照片');
photo('宗祠重修落成', 'images/photo5.svg', '1995-10-01', '成都', '宗祠重修落成庆典。', ['张义宽'], '照片');
photo('首届家族大会', 'images/photo6.svg', '2005-10-02', '成都', '首届张氏家族大会现场。', ['张义正'], '照片');
photo('老宅院墙', 'images/photo7.svg', '1965-01-01', '成都', '老宅青砖院墙。', null, '照片');
photo('张仁广中年照', 'images/photo8.svg', '1960-01-01', '成都', '张仁广中年留影。', ['张仁广'], '照片');
photo('张义宽工作照', 'images/photo9.svg', '2000-01-01', '成都', '张义宽在木器厂工作。', ['张义宽'], '照片');
photo('家族网站上线', 'images/photo10.svg', '2024-09-09', '线上', '张氏家族数字档案馆上线纪念。', ['张智明'], '其他');
photo('老宅银杏', 'images/photo11.svg', '1998-11-01', '成都', '老宅院中银杏秋景。', null, '照片');
photo('三房全家福', 'images/photo12.svg', '1990-06-01', '成都', '张义礼一家合影。', ['张义礼', '张礼全'], '照片');

// 补充：人物 ↔ 照片
for (const p of ['张德厚', '张仁广', '张义宽', '张义正']) {
  const pid = byName[p].id;
  db.prepare('INSERT OR IGNORE INTO entity_links(from_type,from_id,to_type,to_id,role,created_at) VALUES(?,?,?,?,?,?)')
    .run('person', pid, 'photo', photoIds['1985年家族全家福'], '照片', t);
}

// ---------------- 文献 ----------------
const insDoc = db.prepare('INSERT INTO documents(family_id,title,doc_type,doc_date,author,file_path,description,source,created_at) VALUES(1,?,?,?,?,?,?,?,?)');
insDoc.run('张氏族谱·序言', '老族谱', '1908年', '张氏先人', makeDoc('doc1.txt', '张氏族谱序言（节选）\n\n吾张氏祖居山西洪洞，耕读传家……\n\n（本文件为演示数据，内容虚构）'), '始祖时期族谱序言，记载家族源流。', '族谱', t);
insDoc.run('张氏家训手稿', '家书', '1960年', '张德厚', makeDoc('doc2.txt', '张氏家训（手稿）\n\n忠孝传家久，诗书继世长……'), '始祖亲笔家训。', '家书', t);
insDoc.run('1945年迁徙路单', '历史文件', '1945年', '张德厚', makeDoc('doc3.txt', '迁徙路单\n\n自山西洪洞出发，经太原、西安，抵达成都……'), '入川迁徙途中记录。', '家族成员口述', t);
insDoc.run('张义宽荣誉证书', '证书', '1998年', '张氏木器厂', makeDoc('doc4.txt', '荣誉证书\n\n授予：张义宽\n市级劳动模范……'), '长房传人张义宽荣誉证书。', '官方档案', t);
insDoc.run('宗祠重修记', '历史文件', '1995年', '张氏宗族', makeDoc('doc5.txt', '张氏宗祠重修记\n\n岁在乙亥，族人共襄盛举，重修宗祠……'), '宗祠重修记事碑文。', '其他', t);

// ---------------- 故事 ----------------
const insStory = db.prepare('INSERT INTO stories(family_id,title,content,author,story_date,photos,created_at) VALUES(1,?,?,?,?,?,?)');
insStory.run('爷爷第一次坐火车', '1945年迁徙时，张德厚第一次见到火车。他在站台上看了很久，说：“这下好了，再远的路也不怕了。”\n\n（演示故事，虚构）', '张智洁', '2006-01-16', photoIds['始祖与祖母合影'], t);
insStory.run('奶奶的缝纫机', '陈秀兰有一台老式缝纫机，一针一线缝补全家衣物。孩子们的衣服总是一尘不染、补丁整齐。', '张智明', '2019-03-27', null, t);
insStory.run('张氏木器厂的故事', '1980年，张义宽用积攒多年的本钱办起了木器厂。从三人作坊到数十人工厂，木器厂养活了三个房支许多家庭。', '张义正', '2015-11-25', photoIds['张氏木器厂开业'], t);

// ---------------- 口述历史 ----------------
const insOral = db.prepare('INSERT INTO oral_histories(family_id,title,narrator_name,interviewer,oral_date,location,transcript,summary,created_at) VALUES(1,?,?,?,?,?,?,?,?)');
insOral.run('张义正谈家族迁徙', '张义正', '张智洁', '2020-10-02', '成都', '父亲常说，爷爷带着一家人从山西一路走到成都……', '张义正回忆父亲张仁广讲述的入川迁徙经历。', t);
insOral.run('王慧兰谈木器厂岁月', '王慧兰', '张智明', '2021-06-15', '成都', '厂子最红火的时候，过年都给工人发腊肉和糍粑……', '王慧兰回忆木器厂创业岁月。', t);

// ---------------- 家训 / 家规 / 文化 ----------------
const insRule = db.prepare('INSERT INTO family_rules(family_id,category,title,content,source,sort_order,created_at) VALUES(1,?,?,?,?,?,?)');
insRule.run('家训', '忠孝', '忠于国家，孝于父母。', '族谱', 1, t);
insRule.run('家训', '勤俭', '勤俭持家，戒奢戒惰。', '族谱', 2, t);
insRule.run('家训', '读书', '诗书传家，读书明理。', '族谱', 3, t);
insRule.run('家训', '和睦', '兄弟和睦，邻里相亲。', '族谱', 4, t);
insRule.run('家规', '祭祀', '清明冬至，阖族祭祀，不得缺席。', '族谱', 1, t);
insRule.run('家规', '立身', '子弟须正心修身，不事游惰。', '族谱', 2, t);
insRule.run('家规', '婚嫁', '婚嫁须明媒正娶，聘礼有度。', '族谱', 3, t);
insRule.run('格言', '传家格言', '耕读传家，忠厚做人。', '族谱', 1, t);

// ---------------- 家族传统 ----------------
const insTrad = db.prepare('INSERT INTO family_traditions(family_id,name,category,content,origin,created_at) VALUES(1,?,?,?,?,?)');
insTrad.run('清明祭祖', '祭祀', '每年清明，族人齐聚宗祠与祖坟，献花焚香，缅怀先人。', '祖传', t);
insTrad.run('除夕团圆', '节日', '除夕夜全家守岁，初一清晨先拜祖先再拜长辈。', '祖传', t);
insTrad.run('立秋尝新', '节日', '立秋之日，族人共聚老宅，品尝新收的五谷。', '祖传', t);

// ---------------- 珍贵物品 ----------------
const insObj = db.prepare('INSERT INTO family_objects(family_id,name,category,holder,original_owner,era,history,story,created_at) VALUES(1,?,?,?,?,?,?,?,?)');
insObj.run('张德厚怀表', '老物件', '张仁广', '张德厚', '民国时期', '铜壳怀表，随始祖自山西带至成都。', '怀表秒针至今仍会走动，象征家族记忆不曾停歇。', t);
insObj.run('家传玉镯', '传家宝', '张智洁', '陈秀兰', '清末', '翡翠玉镯，祖母传媳，代代相传。', '相传玉镯为陈秀兰嫁妆，见证家族数代姻缘。', t);
insObj.run('老相机', '老物件', '张智明', '张仁广', '1960年代', '海鸥牌相机，记录下家族许多珍贵瞬间。', '相机拍下了1985年全家福。', t);

// ---------------- 人生经历 ----------------
const insLife = db.prepare('INSERT INTO life_events(person_id,year,title,description,sort_order,created_at) VALUES(?,?,?,?,?,?)');
function life(p, events) {
  let i = 0;
  for (const e of events) {
    insLife.run(byName[p].id, e.year, e.title, e.desc || null, i++, t);
  }
}
life('张德厚', [
  { year: 1900, title: '出生', desc: '生于山西洪洞大槐树。' },
  { year: 1918, title: '设塾讲学', desc: '在乡间设私塾，教书育人。' },
  { year: 1945, title: '举家入川', desc: '率全家南迁成都。' },
  { year: 1960, title: '修建祖宅', desc: '主持修建文殊院街老宅。' },
  { year: 1978, title: '逝世', desc: '于成都安详辞世。' }
]);
life('张义宽', [
  { year: 1949, title: '出生' },
  { year: 1970, title: '参加工作', desc: '进入国营木器厂当学徒。' },
  { year: 1980, title: '创办木器厂' },
  { year: 1995, title: '主持重修宗祠' },
  { year: 2000, title: '退休' },
  { year: 2019, title: '逝世' }
]);
life('张智明', [
  { year: 1999, title: '出生' },
  { year: 2017, title: '考入大学', desc: '攻读计算机专业。' },
  { year: 2021, title: '参加工作', desc: '成为软件工程师。' },
  { year: 2024, title: '建设家族网站' }
]);

// ---------------- 成就 ----------------
const insAch = db.prepare('INSERT INTO achievements(person_id,category,title,year,description,source,created_at) VALUES(?,?,?,?,?,?,?)');
function ach(p, list) {
  for (const a of list) {
    insAch.run(byName[p].id, a.cat, a.title, a.year || null, a.desc || null, a.src || null, t);
  }
}
ach('张德厚', [
  { cat: '社会贡献', title: '兴学设塾', year: '1918', desc: '在乡间设私塾三十余年，门生众多。' }
]);
ach('张义宽', [
  { cat: '荣誉', title: '市级劳动模范', year: '1998' },
  { cat: '家族贡献', title: '主持重修宗祠', year: '1995' }
]);
ach('张义正', [
  { cat: '家族贡献', title: '整理家族口述历史', year: '2020', desc: '收集整理家族口述史料十余篇。' }
]);
ach('张礼全', [
  { cat: '职业', title: '博士后研究', year: '2015', desc: '材料科学领域博士后。' }
]);
ach('张智明', [
  { cat: '家族贡献', title: '建设家族数字档案馆', year: '2024', desc: '主持开发张氏家族历史纪念馆网站。' }
]);

// ---------------- 逝者纪念 ----------------
const insMem = db.prepare('INSERT INTO memorials(family_id,person_id,title,epitaph,created_at) VALUES(1,?,?,?,?)');
const memIds = {};
function memorial(p, title, epitaph) {
  const r = insMem.run(byName[p].id, title, epitaph, t);
  memIds[p] = r.lastInsertRowid;
}
memorial('张德厚', '永远铭记', '始祖张德厚，生于清光绪二十六年，殁于一九七八年冬。为人忠厚，乐善好施，1945年携家入川，开枝散叶。其德其行，山高水长。');
memorial('张仁广', '永远铭记', '张仁广，张氏入川第二代。勤俭持家，育三子，家族由此分为三房。');
memorial('张义宽', '永远铭记', '张义宽，长房传人。创办张氏木器厂，主持重修宗祠，热心族务。');
memorial('张智远', '英年早逝', '张智远，张氏第五代。生前热心家族事务，协助整理族谱，惜英年早逝。');

// ---------------- 纪念留言 ----------------
const insMsg = db.prepare('INSERT INTO memorial_messages(memorial_id,user_id,author_name,content,is_public,status,created_at) VALUES(?,?,?,?,?,?,?)');
insMsg.run(memIds['张德厚'], null, '张仁广', '父亲，您安息。您走时走过的路，我们还在走。', 1, 'approved', t);
insMsg.run(memIds['张德厚'], null, '张智洁', '太爷爷的故事听了一遍又一遍，愿您在天堂安好。', 1, 'approved', t);
insMsg.run(memIds['张义宽'], null, '张礼成', '父亲，木器厂还在，家族还在，请您放心。', 1, 'approved', t);

// ---------------- 墓地 ----------------
const insCem = db.prepare('INSERT INTO cemeteries(family_id,name,area,plot,address,lat,lng,buried_date,portrait_photo,epitaph,stone_text,route_note,person_id,note,created_at) VALUES(1,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
const cemIds = {};
function cemetery(p, name, area, plot, addr, lat, lng, buried, epitaph, route) {
  const r = insCem.run(name, area, plot, addr, lat, lng, buried,
    makePhoto(`graves/grave_${byName[p].name}.svg`, name + ' · 墓碑', buried, '#6b7a5a'),
    epitaph, epitaph.split('\n')[0], route, byName[p].id, null, t);
  cemIds[p] = r.lastInsertRowid;
}
cemetery('张德厚', '张氏祖坟', '一号区', 'A-01', '成都市凤凰山麓', 30.7820, 104.0960, '1978-11-06',
  '先考张公德厚之墓\n生于清光绪二十六年三月\n殁于一九七八年十一月', '沿老成绵公路至凤凰山，上山后右转即达。');
cemetery('张仁广', '张氏祖坟', '一号区', 'A-02', '成都市凤凰山麓', 30.7822, 104.0962, '1998-05-20',
  '先考张公仁广之墓\n生于一九二四年六月\n殁于一九九八年五月', '同张德厚墓。');
cemetery('张义宽', '成都北郊公墓', '三区', 'A-128', '成都市新都区石板滩', 30.8230, 104.2030, '2019-04-10',
  '张公义宽之墓\n生于一九四九年八月\n殁于二零一九年四月', '公墓正门入，沿主道至三区。');
cemetery('张智远', '成都北郊公墓', '五区', 'C-006', '成都市新都区石板滩', 30.8235, 104.2035, '2020-12-23',
  '张智远之墓\n生于一九九六年十一月\n殁于二零二零年十二月', '公墓正门入，至五区，近东南角。');

// 墓碑照片
const insGp = db.prepare('INSERT INTO grave_photos(cemetery_id,category,file_path,note,created_at) VALUES(?,?,?,?,?)');
insGp.run(cemIds['张义宽'], '墓碑正面', makePhoto('graves/grave_yikuan_front.svg', '墓碑正面', '三区 A-128', '#7a6a55'), null, t);
insGp.run(cemIds['张义宽'], '墓地全景', makePhoto('graves/grave_yikuan_panorama.svg', '墓区全景', '成都北郊公墓', '#6b7a5a'), null, t);
insGp.run(cemIds['张德厚'], '墓碑正面', makePhoto('graves/grave_dehou_front.svg', '墓碑正面', '张氏祖坟', '#7a6a55'), null, t);

// ---------------- 人物↔事件 关联 ----------------
const link = db.prepare('INSERT INTO entity_links(from_type,from_id,to_type,to_id,role,created_at) VALUES(?,?,?,?,?,?)');
const evByTitle = {};
const evRows = db.prepare('SELECT id,title FROM family_events').all();
for (const e of evRows) evByTitle[e.title] = e.id;
const personEventMap = {
  '始祖张德厚出生': ['张德厚'], '张仁广出生': ['张仁广'], '张德厚举家南迁入川': ['张德厚', '陈秀兰'],
  '张氏分为三房': ['张仁广', '张义宽', '张义正', '张义礼'], '修建张氏老宅': ['张仁广'],
  '张德厚逝世': ['张德厚'], '张义宽创办张氏木器厂': ['张义宽'],
  '重修张氏宗祠': ['张义宽'], '张仁广逝世': ['张仁广'],
  '首届张氏家族大会': ['张义正', '张义宽', '张礼成'], '张义宽逝世': ['张义宽'],
  '张智远逝世': ['张智远'], '建成家族数字档案馆': ['张智明']
};
for (const [title, ps] of Object.entries(personEventMap)) {
  const eid = evByTitle[title];
  if (!eid) continue;
  for (const p of ps) {
    const pid = byName[p] && byName[p].id;
    if (pid) link.run('event', eid, 'person', pid, '人物', t);
  }
}

// ---------------- 用户 ↔ 人物 展示关联（供贡献榜显示） ----------------
const updUser = db.prepare('UPDATE users SET updated_at=? WHERE username=?');
updUser.run(t, 'editor01'); updUser.run(t, 'member01');

db.prepare("UPDATE settings SET value='yes' WHERE key='seed_loaded'").run();

// 统计
const stat = (sql) => db.prepare(sql).get().c;
console.log('[seed] 完成。当前数据：');
console.log(`  人物 ${stat('SELECT COUNT(*) c FROM persons')} 位 / 关系 ${stat('SELECT COUNT(*) c FROM person_relationships')} 条`);
console.log(`  事件 ${stat('SELECT COUNT(*) c FROM family_events')} 条 / 照片 ${stat('SELECT COUNT(*) c FROM photos')} 张 / 文献 ${stat('SELECT COUNT(*) c FROM documents')} 份`);
console.log(`  墓地 ${stat('SELECT COUNT(*) c FROM cemeteries')} 座 / 逝者 ${stat('SELECT COUNT(*) c FROM memorials')} 位`);
