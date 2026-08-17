import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';

export default function Timeline() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/api/events/timeline').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;
  if (!items.length) return <div className="container page"><Empty icon="🕰️" text="暂无时间轴数据" /></div>;

  // 按年代分组
  const groups = {};
  for (const e of items) {
    const y = e.event_year || 0;
    const decade = Math.floor(y / 10) * 10;
    (groups[decade] = groups[decade] || []).push(e);
  }
  const decades = Object.keys(groups).sort((a, b) => a - b);

  return (
    <div className="container page">
      <PageHead en="FAMILY TIMELINE" title="家族历史时间轴" sub="按年代纵览家族的兴衰荣辱" />

      {decades.map((d) => (
        <div key={d} className="card" style={{ marginBottom: 16 }}>
          <div className="flex-between">
            <h3 style={{ margin: 0, fontFamily: 'var(--serif)', color: 'var(--primary-deep)', fontSize: '1.3rem' }}>
              {Number(d) === 0 ? '年代不详' : `${d} 年代`}
            </h3>
            <span className="badge brown">{groups[d].length} 条</span>
          </div>
          <div className="tl mt-8">
            {groups[d]
              .sort((a, b) => (a.event_year || 0) - (b.event_year || 0))
              .map((e) => (
                <div key={e.id} className="tl-item">
                  <div className="year">{e.event_year || '?'}</div>
                  <div className="tt">{e.title}</div>
                  <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                    {e.event_type}{e.event_place ? ` · ${e.event_place}` : ''}
                  </div>
                  {e.description && <div style={{ fontSize: '0.92rem', marginTop: 2 }}>{e.description}</div>}
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
