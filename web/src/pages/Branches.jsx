import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';
import PersonCard from '../components/PersonCard';

export default function Branches() {
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);
  const [persons, setPersons] = useState([]);

  useEffect(() => {
    api.get('/api/branches').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  const open = async (b) => {
    setSel(b);
    setPersons(null);
    try {
      const r = await api.get(`/api/branches/${b.id}/persons`);
      setPersons(r.persons || []);
    } catch (e) { setPersons([]); }
  };

  if (!items) return <Loading />;

  return (
    <div className="container page">
      <PageHead en="FAMILY BRANCHES" title="房支介绍" sub="家族分派流衍，各房枝繁叶茂" />

      {items.length === 0 ? <Empty icon="🏘️" text="暂无房支数据" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))' }}>
          {items.map((b) => (
            <button key={b.id} className="card text-center" onClick={() => open(b)} style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit' }}>
              <div style={{ fontFamily: 'var(--serif)', fontSize: '1.5rem', color: 'var(--primary-deep)' }}>{b.name}</div>
              <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: 4 }}>
                {b.ancestor_name ? `始祖：${b.ancestor_name} · ` : ''}{b.person_count ?? 0} 人
              </div>
              {b.description && <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: 8 }}>{b.description}</p>}
            </button>
          ))}
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `${sel.name} · 房支成员` : ''}>
        {!persons ? <Loading /> : persons.length === 0 ? <Empty icon="👥" text="该房支暂无人物" /> : (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px,1fr))' }}>
            {persons.map((p) => <PersonCard key={p.id} p={p} />)}
          </div>
        )}
      </Modal>
    </div>
  );
}
