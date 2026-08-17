import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';

export default function Culture() {
  const [traditions, setTraditions] = useState(null);
  const [rules, setRules] = useState(null);
  const [sel, setSel] = useState(null);

  useEffect(() => {
    api.get('/api/traditions').then((r) => setTraditions(r.items || [])).catch(() => setTraditions([]));
    api.get('/api/rules').then((r) => setRules(r)).catch(() => setRules({ items: [], grouped: {} }));
  }, []);

  if (!traditions || !rules) return <Loading />;

  const allRules = rules.items || [];
  const grouped = rules.grouped || {};

  return (
    <div className="container page">
      <PageHead en="FAMILY CULTURE" title="家族文化" sub="家风、家训、家规与家族传统" />

      {traditions.length > 0 && (
        <>
          <div className="section-title"><h2>家族传统</h2><div className="line" /></div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))' }}>
            {traditions.map((t) => (
              <button key={t.id} className="card" style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit', textAlign: 'left' }} onClick={() => setSel({ ...t, title: t.name, content: t.content, category: t.category || '传统', author: t.origin }) }>
                <div className="flex-between">
                  <h3 style={{ margin: 0 }}>{t.name}</h3>
                  <span className="badge brown">{t.category || '传统'}</span>
                </div>
                {t.origin && <p className="text-muted" style={{ fontSize: '0.9rem', margin: '6px 0 0' }}>来源：{t.origin}</p>}
                {t.content && <p className="text-muted" style={{ fontSize: '0.92rem', margin: '8px 0 0', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t.content}</p>}
              </button>
            ))}
          </div>
        </>
      )}

      {allRules.length > 0 && (
        <>
          <div className="section-title"><h2>家训 · 家规</h2><div className="line" /></div>
          {Object.entries(grouped).map(([cat, items]) => (
            <div key={cat} className="card mb-16">
              <h3 style={{ marginTop: 0 }}>{cat}</h3>
              {items.map((r) => (
                <button key={r.id} className="rule-item" style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', borderBottom: '1px dashed var(--line)', padding: '10px 0', cursor: 'pointer', fontFamily: 'inherit' }} onClick={() => setSel({ ...r, category: cat })}>
                  <strong>{r.title || '（未命名）'}</strong>
                  {r.content && <span className="text-muted" style={{ fontSize: '0.9rem', marginLeft: 8 }}>{r.content.length > 80 ? r.content.slice(0, 80) + '…' : r.content}</span>}
                </button>
              ))}
            </div>
          ))}
        </>
      )}

      {traditions.length === 0 && allRules.length === 0 && <Empty icon="🏮" text="暂无文化内容" />}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? sel.title : ''} wide>
        {sel && (
          <div>
            <div className="flex flex-wrap mb-8">
              <span className="badge brown">{sel.category || '文化'}</span>
              {sel.author && <span className="badge gray">来源：{sel.author}</span>}
            </div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: '1.05rem', lineHeight: 2.1, whiteSpace: 'pre-wrap' }}>
              {sel.content || '（暂无详细内容）'}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
