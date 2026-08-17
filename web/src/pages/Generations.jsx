import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';
import PersonCard from '../components/PersonCard';

export default function Generations() {
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);
  const [persons, setPersons] = useState([]);

  useEffect(() => {
    api.get('/api/generations').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  const open = async (g) => {
    setSel(g);
    setPersons(null);
    try {
      const r = await api.get(`/api/generations/${g.id}/persons`);
      setPersons(r.persons || []);
    } catch (e) { setPersons([]); }
  };

  if (!items) return <Loading />;

  return (
    <div className="container page">
      <PageHead en="GENERATIONS" title="字辈排行" sub="同宗同源，按字辈排定尊卑长幼" />

      {items.length === 0 ? <Empty icon="📜" text="暂无字辈数据" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px,1fr))' }}>
          {items.map((g) => (
            <button key={g.id} className="card text-center" onClick={() => open(g)} style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit' }}>
              <div style={{ fontFamily: 'var(--serif)', fontSize: '2.6rem', color: 'var(--primary-deep)', lineHeight: 1.2 }}>{g.char || '·'}</div>
              <div style={{ fontFamily: 'var(--serif)', fontWeight: 700 }}>第{g.no}世</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>{g.person_count ?? 0} 人</div>
              {g.char_explanation && <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>{g.char_explanation}</div>}
            </button>
          ))}
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `第${sel.no}世 · ${sel.char}字辈` : ''}>
        {sel && <div style={{ fontFamily: 'var(--serif)', color: 'var(--primary-deep)', marginBottom: 12 }}>{sel.char_explanation}</div>}
        {!persons ? <Loading /> : persons.length === 0 ? <Empty icon="👥" text="该世代暂无人物" /> : (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px,1fr))' }}>
            {persons.map((p) => <PersonCard key={p.id} p={p} />)}
          </div>
        )}
      </Modal>
    </div>
  );
}
