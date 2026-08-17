import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';

const CATS = {
  heirloom: '传家宝', furniture: '家具', clothing: '衣物', tool: '农具工具',
  document: '文书', photo: '照片', other: '其他'
};

const firstPhoto = (o) => (o.photos || '').split(/[,，;；\n]/).map((s) => s.trim()).filter(Boolean)[0] || null;

export default function Objects() {
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);

  useEffect(() => {
    api.get('/api/objects').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  return (
    <div className="container page">
      <PageHead en="FAMILY OBJECTS" title="家族物件" sub="一件旧物，一段往事" />

      {items.length === 0 ? <Empty icon="📦" text="暂无物件记录" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))' }}>
          {items.map((o) => (
            <button key={o.id} className="card text-center" style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit' }} onClick={() => setSel(o)}>
              {firstPhoto(o) ? (
                <img src={firstPhoto(o)} alt={o.name} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 8 }} />
              ) : (
                <div style={{ height: 80, display: 'grid', placeItems: 'center', fontSize: '2.4rem' }}>📦</div>
              )}
              <h3 style={{ margin: '10px 0 4px' }}>{o.name}</h3>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                <span className="badge brown">{CATS[o.category] || o.category || '其他'}</span>
                {o.era && <span className="badge gray">{o.era}</span>}
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? sel.name : ''} wide>
        {sel && (
          <div>
            {firstPhoto(sel) && <img src={firstPhoto(sel)} alt={sel.name} style={{ width: '100%', maxHeight: 380, objectFit: 'contain', borderRadius: 8, background: '#fbf7ec' }} />}
            <div className="flex flex-wrap mt-16 mb-8">
              <span className="badge brown">{CATS[sel.category] || sel.category || '其他'}</span>
              {sel.era && <span className="badge gray">年代：{sel.era}</span>}
              {sel.holder && <span className="badge gold">保管：{sel.holder}</span>}
              {sel.original_owner && <span className="badge gray">原主：{sel.original_owner}</span>}
            </div>
            {sel.history && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, whiteSpace: 'pre-wrap' }}>{sel.history}</p>}
            {sel.story && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, whiteSpace: 'pre-wrap', background: '#fbf7ec', padding: 14, borderRadius: 8 }}>{sel.story}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
