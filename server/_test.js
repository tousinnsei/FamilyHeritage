'use strict';
// 后端验收测试脚本：登录 / 人物CRUD / 家庭关系双向 / 软删除 / 字辈房支 / 墓地 / 迁葬 / 清明
const http = require('http');
const BASE = 'http://localhost:3001';
let token = null;
let pass = 0, fail = 0;

function req(method, path, body, auth = true) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    const u = new URL(BASE + path);
    const r = http.request({ hostname: u.hostname, port: u.port, path: u.pathname + u.search, method, headers }, (res) => {
      let b = '';
      res.on('data', (c) => (b += c));
      res.on('end', () => {
        let j = null;
        try { j = JSON.parse(b); } catch (e) { j = b; }
        resolve({ status: res.statusCode, body: j });
      });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

function check(name, cond, detail) {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}  ${detail || ''}`); }
}

(async () => {
  // ---- 1. 登录 ----
  console.log('\n[1] 登录');
  let r = await req('POST', '/api/auth/login', { username: 'admin', password: 'admin123' }, false);
  check('admin/admin123 登录成功', r.status === 200 && r.body.token, `status=${r.status}`);
  if (r.status === 200) { token = r.body.token; check('角色 super_admin', r.body.user.role_code === 'super_admin'); }
  r = await req('POST', '/api/auth/login', { username: 'admin', password: 'wrong' }, false);
  check('错误密码被拒绝', r.status === 401);
  r = await req('GET', '/api/auth/me');
  check('auth/me 返回当前用户', r.status === 200 && r.body.user.username === 'admin');

  // ---- 2. 人物创建 ----
  console.log('\n[2] 人物 CRUD');
  const ts = Date.now();
  r = await req('POST', '/api/persons', { name: `测试甲${ts}`, gender: '男', birth_date: '1950-01-01', generation_no: 1, occupation: '教师', bio: '测试简介' });
  check('新增人物', r.status === 201 && r.body.id, `status=${r.status}`);
  const pA = r.body.id;
  r = await req('POST', '/api/persons', { name: `测试乙${ts}`, gender: '女', is_deceased: 1, is_alive: 0 });
  check('新增逝者', r.status === 201 && r.body.id);
  const pB = r.body.id;
  r = await req('POST', '/api/persons', { name: `测试丙${ts}`, gender: '男' });
  const pC = r.body.id;
  r = await req('PUT', `/api/persons/${pA}`, { birth_date: '1952-02-02', occupation: '医生' });
  check('编辑人物', r.status === 200);
  r = await req('GET', `/api/persons/${pA}`);
  check('编辑持久化', r.body.birth_date === '1952-02-02' && r.body.occupation === '医生');

  // ---- 3. 家庭关系双向同步 ----
  console.log('\n[3] 家庭关系');
  r = await req('PUT', `/api/persons/${pC}/family`, { father_id: pA, mother_id: pB, spouse_id: null });
  check('设置父子/母子', r.status === 200);
  r = await req('GET', `/api/persons/${pC}/core-family`);
  check('core-family father_id', r.body.father_id === pA);
  check('core-family mother_id', r.body.mother_id === pB);
  r = await req('GET', `/api/persons/${pA}`);
  check('父的子女含丙', (r.body.children || []).some((c) => c.id === pC), JSON.stringify(r.body.children));
  r = await req('GET', `/api/persons/${pC}`);
  check('丙的父母含甲乙', (r.body.parents || []).some((x) => x.id === pA) && (r.body.parents || []).some((x) => x.id === pB));
  // 配偶
  r = await req('POST', '/api/persons/relationships', { person_a_id: pA, person_b_id: pB, relation_type: 'spouse', symmetric: true });
  check('POST relationships 配偶', r.status === 201);
  r = await req('GET', `/api/persons/${pA}`);
  check('甲配偶为乙', (r.body.spouses || []).some((s) => s.id === pB));
  r = await req('GET', `/api/persons/${pB}`);
  check('乙配偶为甲', (r.body.spouses || []).some((s) => s.id === pA));
  // 删除关系双向
  r = await req('GET', `/api/persons/${pA}/relationships`);
  const rel = (r.body || []).find((x) => x.relation_type === 'spouse');
  r = await req('DELETE', `/api/persons/relationships/${rel.id}`);
  check('删除关系', r.status === 200);
  r = await req('GET', `/api/persons/${pA}`);
  check('删除后甲无配偶', (r.body.spouses || []).length === 0);
  r = await req('GET', `/api/persons/${pB}`);
  check('删除后乙无配偶', (r.body.spouses || []).length === 0);

  // ---- 4. 字辈 / 房支 ----
  console.log('\n[4] 字辈 / 房支');
  r = await req('GET', '/api/generations');
  const gens = r.body.items || [];
  if (!gens.length) { r = await req('POST', '/api/generations', { no: 1, label: '第一世', char: '德' }); }
  r = await req('GET', '/api/generations');
  const gen1 = (r.body.items || []).find((g) => g.no === 1);
  r = await req('PUT', `/api/persons/${pA}`, { generation_id: gen1.id });
  check('设置字辈', r.status === 200);
  r = await req('GET', '/api/persons/genealogy');
  const inGen = (r.body.generations || []).find((g) => g.no === 1);
  check('/genealogy 显示该人物', (inGen?.persons || []).some((p) => p.id === pA));
  r = await req('GET', '/api/branches');
  let br = (r.body.items || [])[0];
  if (!br) { r = await req('POST', '/api/branches', { name: `长房${ts}` }); r = await req('GET', '/api/branches'); br = (r.body.items || [])[0]; }
  r = await req('PUT', `/api/persons/${pA}`, { branch_id: br.id });
  check('设置房支', r.status === 200);
  r = await req('GET', `/api/branches/${br.id}/persons`);
  check('/branches 显示该人物', (r.body.persons || []).some((p) => p.id === pA));

  // ---- 5. 逝者纪念 ----
  console.log('\n[5] 逝者纪念');
  r = await req('POST', '/api/memorials', { person_id: pB, title: '永远铭记', epitaph: '德泽长存' });
  check('为逝者创建纪念页', r.status === 201, `status=${r.status} ${JSON.stringify(r.body)}`);
  const memId = r.body.id;
  r = await req('GET', '/api/memorials');
  check('/memorials 出现该逝者', (r.body.items || []).some((m) => m.id === memId));
  r = await req('POST', `/api/memorials/${memId}/light`);
  check('点烛', r.status === 201);
  r = await req('POST', `/api/memorials/${memId}/messages`, { content: '晚辈敬上' });
  check('纪念留言', r.status === 201);
  r = await req('GET', `/api/memorials/${memId}`);
  check('留言读取', (r.body.messages || []).some((m) => m.content === '晚辈敬上'));

  // ---- 6. 墓地 ----
  console.log('\n[6] 墓地 / 地图 / 迁葬');
  r = await req('POST', '/api/cemeteries', { name: `XX公墓${ts}`, park_name: '青松陵园', area: 'A区', plot: '16号', row_no: '12', col_no: '08', grave_no: '16', tombstone_no: 'TS-001', vault_no: 'V-01', address: '成都市某地', lat: 30.572, lng: 104.066, person_id: pB });
  check('创建墓地(含详情字段)', r.status === 201, `status=${r.status} ${JSON.stringify(r.body)}`);
  const cemId = r.body.id;
  r = await req('GET', `/api/cemeteries/${cemId}`);
  check('墓地详情含 burials', (r.body.burials || []).some((b) => b.person_id === pB));
  check('墓地详情含新字段', r.body.row_no === '12' && r.body.tombstone_no === 'TS-001');
  r = await req('POST', `/api/cemeteries/${cemId}/burials`, { person_id: pA });
  check('添加第二位安葬者', r.status === 201);
  r = await req('GET', `/api/cemeteries?person_id=${pA}`);
  check('按逝者查墓地', (r.body.items || []).some((c) => c.id === cemId));
  r = await req('GET', `/api/memorials/${memId}`);
  check('纪念页含墓地', (r.body.cemeteries || []).some((c) => c.id === cemId));
  r = await req('POST', '/api/grave-migrations', { person_id: pB, from_cemetery_id: cemId, migrate_year: 2001, reason: '迁葬至新园区' });
  check('新增迁葬记录', r.status === 201);
  r = await req('GET', `/api/cemeteries/${cemId}/migrations`);
  check('迁葬记录读取', (r.body || []).some((m) => m.reason === '迁葬至新园区'));
  r = await req('GET', '/api/qingming');
  check('清明分组含墓地', (r.body.items || []).some((c) => c.id === cemId && (c.persons || []).some((p) => p.person_id === pB)));

  // ---- 7. 软删除 ----
  console.log('\n[7] 软删除');
  r = await req('DELETE', `/api/persons/${pC}`);
  check('软删除人物', r.status === 200);
  r = await req('GET', `/api/persons/${pC}`);
  check('删除后详情404', r.status === 404);
  r = await req('GET', '/api/persons?limit=500');
  check('删除后列表不显示', !(r.body.items || []).some((p) => p.id === pC));

  console.log(`\n==== 结果: ${pass} 通过, ${fail} 失败 ====`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('TEST ERROR', e); process.exit(1); });
