import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDate } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';

export default function Memorials() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/api/memorials').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  return (
    <div className="container page">
      <PageHead en="IN MEMORIAM" title="逝者纪念" sub="慎终追远，民德归厚" />

      {items.length === 0 ? <Empty icon="🕯️" text="暂无纪念人物" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))' }}>
          {items.map((m) => (
            <Link key={m.id} to={`/memorials/${m.id}`} className="card text-center" style={{ color: 'var(--ink)', display: 'block' }}>
              <div style={{ fontSize: '2.2rem' }}>🕯️</div>
              <h3 style={{ margin: '8px 0 2px' }}>{m.name}</h3>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                {fmtDate(m.birth_date)?.slice(0, 4)} — {fmtDate(m.death_date)?.slice(0, 4)}
              </div>
              <div className="text-muted" style={{ fontSize: '0.82rem', marginTop: 4 }}>
                {m.generation_no ? `第${m.generation_no}世 · ` : ''}{m.branch_name || ''}
              </div>
              {m.epitaph && (
                <p style={{ fontFamily: 'var(--serif)', color: 'var(--primary-deep)', fontSize: '0.95rem', margin: '10px 0 0' }}>{m.epitaph}</p>
              )}
              <div className="mt-16"><span className="btn sm primary">进入纪念堂</span></div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
