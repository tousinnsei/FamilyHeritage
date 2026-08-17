import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp, can } from '../store';

const NAV = [
  { to: '/', label: '首页' },
  { to: '/genealogy', label: '家族谱系' },
  { to: '/persons', label: '人物档案' },
  { to: '/events', label: '大事记' },
  { to: '/timeline', label: '家族历史' },
  { to: '/memorials', label: '逝者纪念' },
  { to: '/map', label: '家族地图' },
  { to: '/migration', label: '迁徙路线' },
  { to: '/photos', label: '老照片' },
  { to: '/stories', label: '家族故事' },
  { to: '/culture', label: '家族文化' },
  { to: '/houses', label: '老宅故居' },
  { to: '/objects', label: '家族物件' },
  { to: '/search', label: '全文检索' }
];

export default function Layout() {
  const { user, logout, config } = useApp();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);
  const family = config.family || {};
  const surname = family.surname || '家';
  const siteName = family.name || '家族历史纪念馆';

  const doLogout = () => {
    logout();
    navigate('/');
  };

  const links = NAV.map((n) => (
    <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={() => setDrawer(false)}>
      {n.label}
    </NavLink>
  ));

  return (
    <>
      <header className="site-header">
        <div className="container bar">
          <Link to="/" className="brand">
            <span className="seal">{surname}</span>
            <span>{siteName}<small>{family.english_name || 'FAMILY HERITAGE ARCHIVE'}</small></span>
          </Link>
          <nav className="nav">{links}</nav>
          <div className="header-right">
            {can(user, 2) && <Link to="/admin" className="btn-solid">管理后台</Link>}
            {user ? (
              <>
                <Link to="/me">{user.display_name || user.username}</Link>
                <button onClick={doLogout}>退出</button>
              </>
            ) : (
              <Link to="/login">登录</Link>
            )}
            <button className="menu-btn" onClick={() => setDrawer(true)}>☰</button>
          </div>
        </div>
      </header>

      {drawer && (
        <>
          <div className="drawer-mask" onClick={() => setDrawer(false)} />
          <div className="drawer">
            <div className="flex-between" style={{ marginBottom: 16 }}>
              <strong style={{ color: '#f3ead8' }}>导航</strong>
              <button className="btn sm ghost" style={{ color: '#d8cdb5' }} onClick={() => setDrawer(false)}>关闭</button>
            </div>
            {links}
          </div>
        </>
      )}

      <main><Outlet /></main>

      <footer className="site-footer">
        <div className="container">
          <div className="cols">
            <div>
              <h4>家族历史纪念馆</h4>
              <div className="motto">慎终追远 · 民德归厚</div>
              <div className="text-muted" style={{ marginTop: 10, fontSize: '0.85rem' }}>
                {family.slogan || '记录过去 · 铭记先人 · 连接家族 · 传承未来'}
              </div>
            </div>
            <div>
              <h4>家族谱系</h4>
              <Link to="/genealogy">家族谱系</Link>
              <Link to="/persons">人物档案</Link>
              <Link to="/generations">字辈排序</Link>
              <Link to="/branches">房支介绍</Link>
            </div>
            <div>
              <h4>历史资料</h4>
              <Link to="/events">大事记</Link>
              <Link to="/documents">家族文献</Link>
              <Link to="/photos">老照片</Link>
              <Link to="/oral-histories">口述历史</Link>
            </div>
            <div>
              <h4>纪念传承</h4>
              <Link to="/memorials">逝者纪念</Link>
              <Link to="/cemeteries">祖坟墓地</Link>
              <Link to="/stats">家族数据</Link>
            </div>
          </div>
          <div className="copy">© {new Date().getFullYear()} {siteName} · 用心记录，代代相传</div>
        </div>
      </footer>
    </>
  );
}
