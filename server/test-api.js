const ExcelJS = require('exceljs');
const fs = require('fs');

async function main() {
  const base = 'http://localhost:3000';
  const get = async (path, token) => {
    const r = await fetch(base + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    return { status: r.status, body: await r.json().catch(() => null) };
  };
  const post = async (path, body, token) => {
    const r = await fetch(base + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body)
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  };

  // 登录
  const login = await post('/api/auth/login', { username: 'admin', password: 'admin123' });
  const tok = login.body.token;
  console.log('login:', login.status, login.body.user.username, login.body.user.role_code);

  // 访客视角
  const guestPersons = await get('/api/persons?limit=200');
  const names = guestPersons.body.items.map((p) => p.name);
  console.log('guest persons total:', guestPersons.body.total, 'items:', names.length, 'has 张智明:', names.includes('张智明'));
  const guestSearch = await get('/api/search?q=' + encodeURIComponent('张智明'));
  console.log('guest search 张智明 persons:', guestSearch.body.persons.length);
  const adminSearch = await get('/api/search?q=' + encodeURIComponent('张智明'), tok);
  console.log('admin search 张智明 persons:', adminSearch.body.persons.length, 'phone visible:', adminSearch.body.persons[0] && adminSearch.body.persons[0].phone);

  // 人物详情
  const p1 = await get('/api/persons/1', tok);
  console.log('p1:', p1.body.name, 'spouse:', p1.body.spouses.length, 'child:', p1.body.children.length, 'life:', p1.body.life_events.length);

  // 关系路径
  const pathRes = await get('/api/persons/1/relation-to/17');
  console.log('path 1->17 found:', pathRes.body.found, 'steps:', pathRes.body.path.length);
  console.log('  ' + pathRes.body.path.map((s) => `[${s.label}]${s.person.name}`).join(' -> '));

  // 字辈/房支
  const gens = await get('/api/generations');
  console.log('generations:', gens.body.items.map((g) => `第${g.no}世:${g.char}(${g.person_count}人)`).join(' '));
  const branches = await get('/api/branches');
  console.log('branches:', branches.body.items.map((b) => `${b.name}(${b.person_count}人)`).join(' '));

  // 导入预览
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('人物');
  ws.addRow(['姓名', '性别', '出生日期', '世代', '字辈', '房支', '职业', '简介']);
  ws.addRow(['张测试男', '男', '1990-05-05', '6', '信', '长房', '工人', '测试导入']);
  ws.addRow(['', '男']); // 空姓名行 -> 错误
  ws.addRow(['李测试女', '女', '1992-08-08', '6', '信', '二房', '护士', '测试导入']);
  const tmp = 'D:/FamilyHeritage/storage/generated/test_import.xlsx';
  await wb.xlsx.writeFile(tmp);

  const fd = new FormData();
  fd.append('type', 'persons');
  fd.append('file', new Blob([fs.readFileSync(tmp)]), 'test_import.xlsx');
  const prev = await fetch(base + '/api/import/preview', { method: 'POST', headers: { Authorization: `Bearer ${tok}` }, body: fd });
  const preview = await prev.json();
  console.log('preview:', prev.status, 'total:', preview.total, 'errors:', preview.errors, 'dups:', preview.duplicates.length);
  const validRows = preview.rows.filter((r) => r.name && r.name !== '');
  const conf = await post('/api/import/confirm', { type: 'persons', rows: validRows }, tok);
  console.log('confirm:', conf.status, 'inserted:', conf.body.inserted, 'failed:', conf.body.failed);
  const check = await get('/api/search?q=' + encodeURIComponent('张测试男'), tok);
  console.log('imported person search count:', check.body.persons.length);

  // 导出
  const exp = await fetch(base + '/api/export/persons', { headers: { Authorization: `Bearer ${tok}` } });
  console.log('export persons status:', exp.status, 'bytes:', (await exp.arrayBuffer()).byteLength);
  const expRel = await fetch(base + '/api/export/relationships', { headers: { Authorization: `Bearer ${tok}` } });
  console.log('export relationships status:', expRel.status, 'bytes:', (await expRel.arrayBuffer()).byteLength);

  // 提交留言（需登录）
  const msg = await post('/api/memorials/1/messages', { content: '测试留言：先人安息。' }, tok);
  console.log('memorial message post:', msg.status, 'id:', msg.body.id);

  console.log('ALL DONE');
}

main().catch((e) => { console.error('TEST ERROR:', e); process.exit(1); });
