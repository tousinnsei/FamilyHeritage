import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';

export default function OralHistories() {
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);

  useEffect(() => {
    api.get('/api/oral-histories').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  return (
    <div className="container page">
      <PageHead en="ORAL HISTORY" title="口述历史" sub="亲历者口中，还原最鲜活的家族记忆" />

      {items.length === 0 ? <Empty icon="🎙️" text="暂无口述历史" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px,1fr))' }}>
          {items.map((o) => (
            <button key={o.id} className="card text-center" style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit' }} onClick={() => setSel(o)}>
              <div style={{ fontSize: '1.8rem' }}>🎙️</div>
              <h3 style={{ margin: '6px 0' }}>{o.title}</h3>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                {o.narrator_name ? `讲述：${o.narrator_name}` : ''}
                {o.oral_date ? ` · ${o.oral_date.slice(0, 10)}` : ''}
              </div>
              {o.summary && <p className="text-muted" style={{ fontSize: '0.9rem', margin: '8px 0 0' }}>{o.summary}</p>}
            </button>
          ))}
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? sel.title : ''} wide>
        {sel && (
          <div>
            <div className="flex flex-wrap mb-8">
              <span className="badge brown">{sel.narrator_name ? `讲述人：${sel.narrator_name}` : '佚名'}</span>
              {sel.interviewer && <span className="badge gray">访谈：{sel.interviewer}</span>}
              {sel.oral_date && <span className="badge gold">📅 {sel.oral_date.slice(0, 10)}</span>}
              {sel.location && <span className="badge gray">📍 {sel.location}</span>}
            </div>
            {sel.audio_path && (
              <div className="mb-16">
                <audio controls src={sel.audio_path} style={{ width: '100%' }} />
              </div>
            )}
            {sel.video_path && (
              <div className="mb-16">
                <video controls src={sel.video_path} style={{ width: '100%' }} />
              </div>
            )}
            {sel.summary && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, whiteSpace: 'pre-wrap' }}>{sel.summary}</p>}
            {sel.transcript && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, whiteSpace: 'pre-wrap', background: '#fbf7ec', padding: 14, borderRadius: 8 }}>{sel.transcript}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
