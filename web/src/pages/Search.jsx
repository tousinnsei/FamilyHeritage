import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import PersonCard from '../components/PersonCard';

const SECTIONS = [
  { key: 'persons', label: '人物', icon: '👥', to: (r) => `/persons/${r.id}`, render: 'person' },
  { key: 'events', label: '事件', icon: '📅', to: (r) => `/events/${r.id}`, date: (r) => r.event_year || (r.event_date || '').slice(0, 10), sub: (r) => [r.event_type, r.event_place].filter(Boolean).join(' · ') },
  { key: 'stories', label: '故事', icon: '📖', to: (r) => `/stories/${r.id}`, date: (r) => (r.story_date || '').slice(0, 10), sub: (r) => r.author },
  { key: 'documents', label: '文献', icon: '📚', to: () => '/documents', date: (r) => (r.doc_date || '').slice(0, 10), sub: (r) => r.doc_type },
  { key: 'photos', label: '照片', icon: '📷', to: () => '/photos', date: (r) => (r.date || '').slice(0, 10), sub: (r) => '' },
  { key: 'cemeteries', label: '墓地', icon: '🪦', to: (r) => `/cemeteries/${r.id}`, sub: (r) => [r.area, r.plot, r.person_name].filter(Boolean).join(' · ') },
  { key: 'locations', label: '地点', icon: '📍', to: () => '/map', sub: (r) => [r.category, r.address].filter(Boolean).join(' · ') },
  { key: 'houses', label: '宅院', icon: '🏠', to: () => '/houses', sub: (r) => r.address },
  { key: 'sites', label: '遗址', icon: '🏛️', to: () => '/map', sub: (r) => [r.category, r.address].filter(Boolean).join(' · ') },
  { key: 'objects', label: '物件', icon: '🗿', to: () => '/objects', sub: (r) => [r.category, r.holder].filter(Boolean).join(' · ') },
  { key: 'oral_histories', label: '口述史', icon: '🎙️', to: () => '/oral-histories', date: (r) => (r.oral_date || '').slice(0, 10), sub: (r) => r.narrator_name },
  { key: 'branches', label: '房支', icon: '🏘️', to: () => '/branches', sub: (r) => r.description },
  { key: 'generations', label: '世代', icon: '📜', to: () => '/generations', sub: (r) => (r.label || r.char ? `第${r.no}世 ${r.label || ''} ${r.char || ''}`.trim() : '') },
];

export default function Search() {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState(null);
  const [searched, setSearched] = useState(false);

  const doSearch = async (e) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    setResults(null);
    setSearched(true);
    try {
      const r = await api.get(`/api/search?q=${encodeURIComponent(keyword)}`);
      setResults(r || {});
    } catch (err) {
      setResults({});
    }
  };

  const sections = results
    ? SECTIONS.filter((s) => (results[s.key] || []).length > 0)
    : [];
  const total = sections.reduce((n, s) => n + results[s.key].length, 0);

  return (
    <div className="container page">
      <PageHead en="SEARCH" title="全文检索" sub="搜索人物、事件、故事、文献…" />

      <form className="searchbox" onSubmit={doSearch} style={{ maxWidth: 620, margin: '0 auto 30px' }}>
        <input
          placeholder="输入关键词，如姓名、地名、事件…"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ padding: '12px 16px', fontSize: '1rem' }}
        />
        <button className="btn primary" type="submit">搜索</button>
      </form>

      {!searched && <Empty icon="🔍" text="输入关键词开始搜索" />}

      {searched && !results && <Loading />}

      {searched && results && total === 0 && <Empty icon="🍂" text={`未找到与"${keyword}"相关的内容`} />}

      {searched && results && total > 0 && (
        <>
          <div className="text-muted mb-16">共找到 {total} 条结果</div>
          {sections.map((s) => (
            <div key={s.key} className="mb-24">
              <div className="section-title">
                <h2>{s.icon} {s.label}</h2><div className="line" />
              </div>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))' }}>
                {results[s.key].map((r) =>
                  s.render === 'person' ? (
                    <PersonCard key={r.id} p={r} />
                  ) : (
                    <Link key={r.id} to={s.to(r)} className="card" style={{ display: 'block' }}>
                      <div className="flex-between">
                        <span className="badge brown">{s.label}</span>
                        {s.date && s.date(r) && <span className="text-muted" style={{ fontSize: '0.82rem' }}>{s.date(r)}</span>}
                      </div>
                      <h3 style={{ margin: '8px 0 4px', fontSize: '1.05rem' }}>{r.title || r.name}</h3>
                      {s.sub && s.sub(r) && <div className="text-muted" style={{ fontSize: '0.85rem' }}>{s.sub(r)}</div>}
                    </Link>
                  )
                )}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
