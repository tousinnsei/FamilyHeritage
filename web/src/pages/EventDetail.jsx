import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fmtDate } from '../api';
import { Loading, Empty } from '../components/Basic';

export default function EventDetail() {
  const { id } = useParams();
  const [e, setE] = useState(null);

  useEffect(() => {
    setE(null);
    api.get(`/api/events/${id}`).then(setE).catch(() => setE(false));
    window.scrollTo(0, 0);
  }, [id]);

  if (e === false) return <div className="container page"><Empty icon="📅" text="事件不存在" /></div>;
  if (!e) return <Loading />;

  return (
    <div className="container page" style={{ maxWidth: 860 }}>
      <Link to="/events" className="btn sm ghost mb-8">← 返回大事记</Link>
      <div className="card">
        <div className="text-muted" style={{ fontFamily: 'var(--serif)' }}>
          {e.event_year || '?'}年{e.era_name ? ` · ${e.era_name}` : ''}
        </div>
        <h1 style={{ margin: '4px 0 10px' }}>{e.title}</h1>
        <div className="flex flex-wrap mb-8">
          {e.event_type && <span className="badge brown">{e.event_type}</span>}
          {e.event_place && <span className="badge gold">📍 {e.event_place}</span>}
          {e.credibility && <span className="badge gray">可信度：{e.credibility}</span>}
        </div>
        {e.description && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, whiteSpace: 'pre-wrap' }}>{e.description}</p>}
        {e.source_name && <div className="text-muted" style={{ fontSize: '0.85rem' }}>资料来源：{e.source_name}</div>}
      </div>

      {e.persons && e.persons.length > 0 && (
        <div className="card mt-16">
          <h3 style={{ marginTop: 0 }}>相关人物</h3>
          <div className="flex flex-wrap">
            {e.persons.map((p) => (
              <Link key={p.id} to={`/persons/${p.id}`} className="badge brown" style={{ fontSize: '0.92rem', padding: '6px 14px' }}>
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {e.photos && e.photos.length > 0 && (
        <div className="card mt-16">
          <h3 style={{ marginTop: 0 }}>相关影像</h3>
          <div className="photo-grid">
            {e.photos.map((ph) => (
              <a key={ph.id} href={ph.file_path} target="_blank" rel="noreferrer" className="photo-card">
                <img src={ph.file_path} alt={ph.title || '照片'} loading="lazy" />
                <div className="cap">{ph.title || ''}</div>
              </a>
            ))}
          </div>
        </div>
      )}
      <div className="text-muted mt-16" style={{ fontSize: '0.82rem' }}>
        录入于 {fmtDate(e.created_at)}
      </div>
    </div>
  );
}
