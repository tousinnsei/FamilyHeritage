'use strict';
const http = require('http');
function req(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const u = new URL('http://localhost:3001' + path);
    const r = http.request({ hostname: u.hostname, port: u.port, path: u.pathname, method, headers }, (res) => {
      let b = '';
      res.on('data', (c) => (b += c));
      res.on('end', () => resolve({ status: res.statusCode, body: b }));
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}
(async () => {
  const l = await req('POST', '/api/auth/login', { username: 'admin', password: 'admin123' });
  const token = JSON.parse(l.body).token;
  const c1 = await req('POST', '/api/persons', { name: '配偶测试男', gender: '男' }, token);
  const c2 = await req('POST', '/api/persons', { name: '配偶测试女', gender: '女' }, token);
  const a = JSON.parse(c1.body).id, b = JSON.parse(c2.body).id;
  console.log('persons', a, b);
  const r = await req('POST', '/api/relationships', { person_a_id: a, person_b_id: b, relation_type: 'spouse', symmetric: true }, token);
  console.log('POST /relationships ->', r.status, r.body);
  const f = await req('GET', `/api/persons/${a}/relationships`, null, token);
  console.log('GET /persons/:id/relationships ->', f.status, f.body);
})().catch((e) => console.error(e));
