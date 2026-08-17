import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, lifeRange } from '../api';
import { Loading, Empty } from '../components/Basic';

export default function PersonDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [tab, setTab] = useState('bio');

  useEffect(() => {
    setP(null);
    api.get(`/api/persons/${id}`).then(setP).catch(() => setP(false));
    window.scrollTo(0, 0);
  }, [id]);

  if (p === false) return <div className="container page"><Empty icon="👤" text="人物不存在或无权查看" /></div>;
  if (!p) return <Loading />;

  const relationSection = (title, list) => {
    if (!list || !list.length) return null;
    return (
      <div className="mb-16">
        <div style={{ fontFamily: 'var(--serif)', fontWeight: 700, marginBottom: 8 }}>{title}</div>
        <div className="flex flex-wrap">
          {list.map((x) => (
            <Link key={x.id} to={`/persons/${x.id}`} className="badge brown" style={{ fontSize: '0.9rem', padding: '5px 12px' }}>
              {x.name}
            </Link>
          ))}
        </div>
      </div>
    );
  };

  const tabs = [
    ['bio', '生平简介'],
    ['family', '家庭关系'],
    ['events', '相关事件'],
    ['achievements', '成就贡献'],
    ['stories', '相关故事'],
    ['photos', '影像']
  ];

  return (
    <div className="container page">
      {/* 头部 */}
      <div className="card" style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div>
          {p.portrait ? (
            <img src={p.portrait} alt={p.name} style={{ width: 150, height: 190, objectFit: 'cover', borderRadius: 12, border: '2px solid var(--line)' }} />
          ) : (
            <div style={{ width: 150, height: 190, borderRadius: 12, background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: '3.2rem', color: 'var(--primary-deep)' }}>{p.name[0]}</div>
          )}
        </div>
        <div className="grow" style={{ minWidth: 280 }}>
          <div className="flex" style={{ alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: '1.9rem' }}>{p.name}</h1>
            {p.courtesy_name && <span style={{ color: 'var(--muted)' }}>字 {p.courtesy_name}</span>}
            {p.art_name && <span style={{ color: 'var(--muted)' }}>号 {p.art_name}</span>}
          </div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: '1.1rem', color: 'var(--primary-deep)', margin: '6px 0' }}>{lifeRange(p)}</div>
          <div className="mb-8">
            {p.generation_no && <span className="badge brown">第{p.generation_no}世 · {p.generation_char}字辈</span>}
            {p.branch_name && <span className="badge gold">{p.branch_name}</span>}
            {p.is_ancestor && <span className="badge gold">始祖</span>}
            {p.is_alive ? <span className="badge green">在世</span> : <span className="badge gray">已故</span>}
          </div>
          <div className="text-muted" style={{ fontSize: '0.9rem' }}>
            {p.occupation && <div>职业：{p.occupation}</div>}
            {p.birth_place && <div>出生地：{p.birth_place}</div>}
            {p.death_place && <div>去世地：{p.death_place}</div>}
          </div>
        </div>
        <div className="flex" style={{ alignItems: 'flex-start' }}>
          <Link to="/persons" className="btn sm ghost">← 返回</Link>
        </div>
      </div>

      {/* 标签页 */}
      <div className="flex flex-wrap" style={{ margin: '20px 0 16px' }}>
        {tabs.map(([k, label]) => (
          <button key={k} className={`btn sm ${tab === k ? 'primary' : 'ghost'}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {tab === 'bio' && (
        <div className="card" style={{ fontFamily: 'var(--serif)', lineHeight: 2, fontSize: '1.02rem' }}>
          <h3 style={{ marginTop: 0 }}>生平简介</h3>
          {p.bio ? <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{p.bio}</p> : <Empty icon="📜" text="暂无生平简介" />}
          {p.source_name && <div className="text-muted mt-8" style={{ fontSize: '0.85rem' }}>资料来源：{p.source_name}</div>}
        </div>
      )}

      {tab === 'family' && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>家庭成员</h3>
          {relationSection('父母', p.parents)}
          {relationSection('配偶', p.spouses)}
          {relationSection('子女', p.children)}
          {relationSection('兄弟姐妹', p.siblings)}
          {!p.parents?.length && !p.spouses?.length && !p.children?.length && !p.siblings?.length && (
            <Empty icon="🏠" text="暂无家庭关系记录" />
          )}
        </div>
      )}

      {tab === 'events' && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>人生大事</h3>
          {p.events && p.events.length ? (
            <div className="tl">
              {p.events.map((e) => (
                <div key={e.id} className="tl-item">
                  <div className="year">{e.event_year || ''}</div>
                  <div className="tt">{e.title}</div>
                  <div className="text-muted" style={{ fontSize: '0.85rem' }}>{e.event_type}{e.event_place ? ` · ${e.event_place}` : ''}</div>
                  {e.description && <div style={{ fontSize: '0.92rem', marginTop: 4 }}>{e.description}</div>}
                </div>
              ))}
            </div>
          ) : <Empty icon="📅" text="暂无事件记录" />}
        </div>
      )}

      {tab === 'achievements' && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>成就贡献</h3>
          {p.achievements && p.achievements.length ? (
            <div className="tl">
              {p.achievements.map((a, i) => (
                <div key={i} className="tl-item">
                  <div className="year">{a.year || ''}</div>
                  <div className="tt">{a.category} · {a.title}</div>
                  {a.description && <div style={{ fontSize: '0.92rem', marginTop: 4 }}>{a.description}</div>}
                </div>
              ))}
            </div>
          ) : <Empty icon="🏅" text="暂无成就记录" />}
        </div>
      )}

      {tab === 'stories' && (
        <div>
          {p.stories && p.stories.length ? (
            p.stories.map((s) => (
              <Link key={s.id} to={`/stories/${s.id}`} className="card" style={{ display: 'block' }}>
                <div style={{ fontFamily: 'var(--serif)', fontWeight: 700 }}>📖 {s.title}</div>
                <div className="text-muted" style={{ fontSize: '0.85rem' }}>{s.author || '佚名'} · {s.story_date ? s.story_date.slice(0, 10) : ''}</div>
              </Link>
            ))
          ) : <Empty icon="📖" text="暂无相关故事" />}
        </div>
      )}

      {tab === 'photos' && (
        <div className="photo-grid">
          {p.photos && p.photos.length ? (
            p.photos.map((ph) => (
              <a key={ph.photo_id} href={ph.file_path} target="_blank" rel="noreferrer" className="photo-card">
                <img src={ph.file_path} alt={ph.caption || ph.title || '照片'} loading="lazy" />
                <div className="cap">{ph.title || ph.caption || '照片'}</div>
              </a>
            ))
          ) : <Empty icon="📷" text="暂无照片" />}
        </div>
      )}
    </div>
  );
}
