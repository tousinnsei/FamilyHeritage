import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';

export default function Houses() {
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);

  useEffect(() => {
    api.get('/api/houses').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  return (
    <div className="container page">
      <PageHead en="OLD HOUSES" title="老宅故居" sub="物换星移，故居犹存" />

      {items.length === 0 ? <Empty icon="🏯" text="暂无老宅记录" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px,1fr))' }}>
          {items.map((h) => (
            <button key={h.id} className="card" style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit', textAlign: 'left' }} onClick={() => setSel(h)}>
              {h.photo && <img src={h.photo} alt={h.name} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8 }} />}
              <h3 style={{ margin: '10px 0 4px' }}>🏯 {h.name}</h3>
              <div className="text-muted" style={{ fontSize: '0.88rem' }}>
                {h.address ? `📍 ${h.address}` : ''}
                {h.built_time ? ` · 建於 ${h.built_time}` : ''}
              </div>
              {h.history && <p className="text-muted" style={{ fontSize: '0.9rem', margin: '8px 0 0', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{h.history}</p>}
            </button>
          ))}
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? sel.name : ''} wide>
        {sel && (
          <div>
            {sel.photo && <img src={sel.photo} alt={sel.name} style={{ width: '100%', maxHeight: 380, objectFit: 'cover', borderRadius: 8 }} />}
            <div className="flex flex-wrap mt-16 mb-8">
              {sel.address && <span className="badge gold">📍 {sel.address}</span>}
              {sel.built_time && <span className="badge gray">建于 {sel.built_time}</span>}
              {sel.abandoned_time && <span className="badge brown">荒废于 {sel.abandoned_time}</span>}
            </div>
            {sel.history && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, whiteSpace: 'pre-wrap' }}>{sel.history}</p>}
            {sel.residents && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, whiteSpace: 'pre-wrap', background: '#fbf7ec', padding: 14, borderRadius: 8 }}>居住人物：{sel.residents}</p>}
            {sel.note && <p className="text-muted" style={{ fontSize: '0.9rem' }}>备注：{sel.note}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
