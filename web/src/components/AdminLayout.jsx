import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp, can } from '../store';

const MENU = [
  { to: '/admin', label: '🏛️ 数据总览', end: true },
  { to: '/admin/persons', label: '👥 人物管理' },
  { to: '/admin/relations', label: '🧬 关系管理' },
  { to: '/admin/generations', label: '📜 字辈管理' },
  { to: '/admin/branches', label: '🏘️ 房支管理' },
  { to: '/admin/events', label: '📅 事件管理' },
  { to: '/admin/stories', label: '📖 故事管理' },
  { to: '/admin/migrations', label: '🚶 迁徙管理' },
  { to: '/admin/memorials', label: '🕊️ 纪念管理' },
  { to: '/admin/cemeteries', label: '🪦 墓地管理' },
  { to: '/admin/photos', label: '📷 照片管理' },
  { to: '/admin/import', label: '📥 导入导出' },
  { to: '/admin/users', label: '👤 用户管理' },
  { to: '/admin/revisions', label: '🕘 修订记录' },
  { to: '/admin/submissions', label: '📮 投稿管理' },
  { to: '/admin/settings', label: '⚙️ 系统设置' }
];

export default function AdminLayout() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!can(user, 2)) {
    return (
      <div className="page container">
        <div className="card text-center" style={{ maxWidth: 420, margin: '60px auto' }}>
          <h2>无权访问</h2>
          <p className="text-muted">管理后台需要编辑及以上权限。</p>
          <Link to="/" className="btn primary">返回首页</Link>
        </div>
      </div>
    );
  }

  const menu = MENU.map((m) => (
    <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setOpen(false)}>{m.label}</NavLink>
  ));

  return (
    <div className="admin-layout">
      <aside className="admin-side">
        <Link to="/" className="brand" style={{ paddingBottom: 16 }}>
          <span className="seal">{'管'}</span>
          <span>家族管理后台</span>
        </Link>
        {menu}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 12, paddingTop: 8 }}>
          <Link to="/">← 返回前台</Link>
          <button onClick={() => { navigate('/'); }} style={{ background: 'none', border: 'none', color: '#cbbda0', padding: '9px 22px', fontSize: '0.9rem', display: 'flex', gap: 8, width: '100%' }}>
            🏠 回首页
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <button className="btn sm ghost" onClick={() => setOpen(true)}>☰ 菜单</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="text-muted">{user.display_name || user.username}（{user.role_code}）</span>
          </div>
        </div>
        {open && (
          <div className="admin-side" style={{ position: 'fixed', inset: '0 auto 0 0', width: 240, zIndex: 70 }}>
            <Link to="/admin" className="brand" style={{ paddingBottom: 16 }}>
              <span className="seal">管</span><span>家族管理后台</span>
            </Link>
            {menu}
            <button onClick={() => setOpen(false)} className="btn sm ghost" style={{ margin: '12px 22px', color: '#d8cdb5' }}>关闭菜单</button>
          </div>
        )}
        <Outlet />
      </div>
    </div>
  );
}
