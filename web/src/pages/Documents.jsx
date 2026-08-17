import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';

const CATS = {
  genealogy_book: '族谱', letter: '书信', deed: '契约文书', diary: '日记',
  certificate: '证件', news: '报刊', school: '学校资料', other: '其他'
};

export default function Documents() {
  const [items, setItems] = useState(null);
  const [cat, setCat] = useState('');
  const [keyword, setKeyword] = useState('');
  const [sel, setSel] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (cat) params.set('doc_type', cat);
    if (keyword) params.set('keyword', keyword);
    api.get(`/api/documents?${params}`)
      .then((r) => setItems(r.items || []))
      .catch(() => setItems([]));
  }, [cat, keyword]);

  return (
    <div className="container page">
      <PageHead en="FAMILY DOCUMENTS" title="家族文献" sub="书信、契约、日记与文书档案" />

      <div className="card mb-16">
        <div className="flex flex-wrap">
          <div className="searchbox grow" style={{ minWidth: 220 }}>
            <input placeholder="搜索文献标题、内容…" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          </div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} style={{ minWidth: 150 }}>
            <option value="">全部分类</option>
            {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📚" text="暂无文献" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))' }}>
          {items.map((d) => (
            <button key={d.id} className="card text-center" style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit' }} onClick={() => setSel(d)}>
              <div style={{ fontSize: '1.8rem' }}>📜</div>
              <h3 style={{ margin: '6px 0' }}>{d.title}</h3>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                <span className="badge brown">{CATS[d.doc_type] || d.doc_type}</span>
                {d.doc_date && <span className="badge gray">{d.doc_date.slice(0, 10)}</span>}
              </div>
              {d.description && <p className="text-muted" style={{ fontSize: '0.88rem', margin: '8px 0 0' }}>{d.description}</p>}
            </button>
          ))}
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? sel.title : ''} wide>
        {sel && (
          <div>
            <div className="flex flex-wrap mb-8">
              <span className="badge brown">{CATS[sel.doc_type] || sel.doc_type}</span>
              {sel.doc_date && <span className="badge gray">日期：{sel.doc_date.slice(0, 10)}</span>}
              {sel.author && <span className="badge gold">作者：{sel.author}</span>}
            </div>
            {sel.description && <p style={{ fontFamily: 'var(--serif)', lineHeight: 1.9, whiteSpace: 'pre-wrap' }}>{sel.description}</p>}
            {sel.file_path && (
              <div className="mt-16">
                <a className="btn primary" href={sel.file_path} target="_blank" rel="noreferrer">下载/查看原件</a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
