// API 请求封装
const TOKEN_KEY = 'fh_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(path, { ...options, headers });
  if (res.status === 401 && !path.includes('/auth/login')) {
    setToken(null);
    if (window.location.pathname.startsWith('/admin')) {
      window.location.href = '/login?next=' + encodeURIComponent(window.location.pathname + window.location.search);
    }
  }
  const ct = res.headers.get('content-type') || '';
  let data = null;
  if (ct.includes('application/json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }
  if (!res.ok) {
    const msg = (data && data.error) || `请求失败 (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: body instanceof FormData ? body : JSON.stringify(body) }),
  del: (path) => request(path, { method: 'DELETE' }),
  upload: (path, formData) => request(path, { method: 'POST', body: formData })
};

// 时间工具
export function yearOf(dateStr) {
  if (!dateStr) return null;
  return String(dateStr).slice(0, 4);
}
export function fmtDate(dateStr) {
  if (!dateStr) return '';
  return String(dateStr).slice(0, 10);
}
export function lifeRange(p) {
  const b = yearOf(p.birth_date);
  const d = yearOf(p.death_date);
  if (!b && !d) return '';
  if (p.is_alive) return b ? `${b} —` : '在世';
  return `${b || '?'} — ${d || ''}`;
}
