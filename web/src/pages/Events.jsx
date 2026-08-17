import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';

export default function Events() {
  const [items, setItems] = useState(null);
  const [types, setTypes] = useState([]);
  const [type, setType] = useState('');
  const [year, setYear] = useState('');
  const [keyword, setKeyword] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/api/events/types').then(setTypes).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ page, limit: 20 });
    if (type) params.set('type', type);
    if (year) params.set('year_from', year);
    if (keyword) params.set('keyword', keyword);
    setItems(null);
    api.get(`/api/events?${params}`)
      .then((r) => { setItems(r.items); setTotal(r.total); })
      .catch(() => setItems([]));
  }, [type, year, keyword, page]);

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="container page">
      <PageHead en="FAMILY EVENTS" title="家族大事记" sub="记录家族发展史上的重要节点" />

      <div className="card mb-16">
        <div className="flex flex-wrap">
          <div className="searchbox grow" style={{ minWidth: 220 }}>
            <input placeholder="搜索事件关键词…" value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }} />
          </div>
          <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
            <option value="">全部类型</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input placeholder="起始年代，如 1930" style={{ width: 150 }} value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }} />
        </div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📅" text="暂无相关事件" /> : (
        <>
          <div className="text-muted mb-8">共 {total} 条事件</div>
          <div className="tl">
            {items.map((e) => (
              <Link key={e.id} to={`/events/${e.id}`} className="tl-item" style={{ display: 'block' }}>
                <div className="year">{e.event_year || '?'}</div>
                <div className="tt">{e.title}</div>
                <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                  <span className="badge brown">{e.event_type}</span>
                  {e.era_name && <span className="badge gold">{e.era_name}</span>}
                  {e.event_place && <span>　📍 {e.event_place}</span>}
                </div>
                {e.description && <p style={{ fontSize: '0.92rem', margin: '4px 0 0' }}>{e.description}</p>}
              </Link>
            ))}
          </div>
          <div className="flex" style={{ justifyContent: 'center', marginTop: 24 }}>
            <button className="btn sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</button>
            <span className="text-muted" style={{ margin: '0 10px' }}>第 {page} / {totalPages} 页</span>
            <button className="btn sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>下一页</button>
          </div>
        </>
      )}
    </div>
  );
}
