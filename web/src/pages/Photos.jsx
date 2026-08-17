import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';

export default function Photos() {
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);
  const [decade, setDecade] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const params = new URLSearchParams({ page, limit: 24 });
    if (decade) params.set('decade', decade);
    if (keyword) params.set('keyword', keyword);
    setItems(null);
    api.get(`/api/photos?${params}`)
      .then((r) => setItems(r.items || []))
      .catch(() => setItems([]));
  }, [decade, keyword, page]);

  return (
    <div className="container page">
      <PageHead en="PHOTO ARCHIVE" title="老照片" sub="一张照片，一段尘封的记忆" />

      <div className="card mb-16">
        <div className="flex flex-wrap">
          <div className="searchbox grow" style={{ minWidth: 220 }}>
            <input placeholder="搜索照片标题、说明…" value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }} />
          </div>
          <input placeholder="年代，如 1950" style={{ width: 130 }} value={decade} onChange={(e) => { setDecade(e.target.value); setPage(1); }} />
        </div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📷" text="暂无照片" /> : (
        <div className="photo-grid">
          {items.map((p) => (
            <div key={p.id} className="photo-card" onClick={() => setSel(p)}>
              <img src={p.file_path} alt={p.title || '照片'} loading="lazy" />
              <div className="cap">
                <div>{p.title || '未命名照片'}</div>
                <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>{p.date ? p.date.slice(0, 7) : ''}{p.place ? ` · ${p.place}` : ''}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? sel.title : ''} wide>
        {sel && (
          <div>
            <div style={{ textAlign: 'center', background: '#000', borderRadius: 10, overflow: 'hidden' }}>
              <img src={sel.file_path} alt={sel.title} style={{ maxHeight: 520, width: 'auto', maxWidth: '100%' }} />
            </div>
            <div className="flex flex-wrap mt-16">
              {sel.date && <span className="badge gold">📅 {sel.date.slice(0, 10)}</span>}
              {sel.place && <span className="badge brown">📍 {sel.place}</span>}
              {sel.photographer && <span className="badge gray">摄影：{sel.photographer}</span>}
            </div>
            {sel.description && <p style={{ fontFamily: 'var(--serif)', lineHeight: 1.9, margin: '12px 0 0' }}>{sel.description}</p>}
            {sel.persons && sel.persons.length > 0 && (
              <div className="flex flex-wrap mt-8">
                <span className="text-muted" style={{ fontSize: '0.85rem', alignSelf: 'center' }}>图中人物：</span>
                {sel.persons.map((p) => <span key={p.id} className="badge brown">{p.name}</span>)}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
