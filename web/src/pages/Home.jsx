import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDate } from '../api';
import { useApp } from '../store';
import { Loading, Empty } from '../components/Basic';
import PersonCard from '../components/PersonCard';

export default function Home() {
  const { config } = useApp();
  const family = config.family || {};
  const surname = family.surname || '家';

  const [stats, setStats] = useState(null);
  const [today, setToday] = useState(null);
  const [latest, setLatest] = useState(null);
  const [memorials, setMemorials] = useState(null);

  useEffect(() => {
    api.get('/api/stats').then((r) => setStats(r.stats)).catch(() => setStats({}));
    api.get('/api/stats/today').then((r) => setToday(r)).catch(() => setToday({ items: [] }));
    api.get('/api/persons?limit=8').then((r) => setLatest(r.items)).catch(() => setLatest([]));
    api.get('/api/memorials?limit=3').then((r) => setMemorials(r.items)).catch(() => setMemorials([]));
  }, []);

  const statDefs = [
    ['persons', '人物', '👥'], ['generations', '世代', '📜'], ['branches', '房支', '🏘️'],
    ['events', '大事', '📅'], ['photos', '照片', '📷'], ['documents', '文献', '📚'],
    ['stories', '故事', '📖'], ['cemeteries', '墓地', '🪦'], ['memorials', '纪念', '🕯️']
  ];

  const quickLinks = [
    { to: '/genealogy', icon: '🌳', label: '家族谱系' },
    { to: '/persons', icon: '👥', label: '人物档案' },
    { to: '/timeline', icon: '🕰️', label: '家族历史' },
    { to: '/memorials', icon: '🕯️', label: '逝者纪念' },
    { to: '/photos', icon: '📷', label: '老照片' },
    { to: '/stories', icon: '📖', label: '家族故事' },
    { to: '/map', icon: '🗺️', label: '家族地图' },
    { to: '/documents', icon: '📚', label: '家族文献' }
  ];

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <div className="inner">
          <div className="seal-big">{surname}</div>
          <h1>{family.name || '家族历史纪念馆'}</h1>
          <div className="sub">{family.english_name || 'FAMILY HERITAGE ARCHIVE'}</div>
          <div className="motto">
            {(family.slogan || '记录过去 铭记先人 连接家族 传承未来').split(/\s+/).map((s, i) => (
              <span key={i}><b>·</b>{s}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="container page">
        {/* 数据概览 */}
        <div className="section-title">
          <h2>家族数据概览</h2><div className="line" />
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px,1fr))' }}>
          {statDefs.map(([key, label, icon]) => (
            <div key={key} className="card text-center" style={{ padding: '14px 8px' }}>
              <div style={{ fontSize: '1.3rem' }}>{icon}</div>
              <div className="stat-num">{stats ? (stats[key] ?? 0) : '—'}</div>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* 快速入口 */}
        <div className="section-title">
          <h2>快速浏览</h2><div className="line" />
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px,1fr))' }}>
          {quickLinks.map((q) => (
            <Link key={q.to} to={q.to} className="card text-center" style={{ padding: '18px 8px', color: 'var(--ink)' }}>
              <div style={{ fontSize: '1.8rem' }}>{q.icon}</div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: '1rem' }}>{q.label}</div>
            </Link>
          ))}
        </div>

        {/* 今日记忆 */}
        <div className="section-title">
          <h2>今日家族记忆</h2><div className="line" />
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>{today?.date || ''}</span>
        </div>
        {!today ? <Loading /> : (today.items || []).length === 0 ? (
          <Empty icon="🌙" text="今日暂无值得纪念的日子" />
        ) : (
          <div className="card today-card">
            {(today.items || []).map((it, i) => (
              <div key={i} className="today-item">
                <div className="y">{it.year || ''}</div>
                <div className="grow">
                  <div>
                    <span className="badge brown">{it.kind === 'birthday' ? '生辰' : it.kind === 'memorial' ? '忌日' : '事件'}</span>
                    {' '}
                    {it.person_id ? <Link to={`/persons/${it.person_id}`}>{it.title}</Link> : <strong>{it.title}</strong>}
                  </div>
                  {it.place && <div className="text-muted" style={{ fontSize: '0.85rem' }}>{it.place}</div>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 最新人物 + 逝者纪念 */}
        <div className="grid" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
          <div>
            <div className="section-title">
              <h2>最近录入人物</h2><div className="line" />
              <Link to="/persons" className="text-muted" style={{ fontSize: '0.85rem' }}>全部 →</Link>
            </div>
            {!latest ? <Loading /> : latest.length === 0 ? <Empty /> : (
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))' }}>
                {latest.map((p) => <PersonCard key={p.id} p={p} />)}
              </div>
            )}
          </div>
          <div>
            <div className="section-title">
              <h2>逝者纪念</h2><div className="line" />
              <Link to="/memorials" className="text-muted" style={{ fontSize: '0.85rem' }}>全部 →</Link>
            </div>
            {!memorials ? <Loading /> : memorials.length === 0 ? <Empty icon="🕯️" text="暂无纪念" /> : (
              <div>
                {memorials.map((m) => (
                  <Link key={m.id} to={`/memorials/${m.id}`} className="card" style={{ display: 'block' }}>
                    <div className="flex-between">
                      <span style={{ fontFamily: 'var(--serif)', fontSize: '1.1rem' }}>🕯️ {m.name}</span>
                      <span className="badge gray">{fmtDate(m.birth_date)?.slice(0, 4)}—{fmtDate(m.death_date)?.slice(0, 4)}</span>
                    </div>
                    {m.epitaph && <p className="text-muted" style={{ fontSize: '0.85rem', margin: '6px 0 0', fontFamily: 'var(--serif)' }}>{m.epitaph}</p>}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
