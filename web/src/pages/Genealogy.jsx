import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, lifeRange } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import Modal from '../components/Modal';

function PersonNode({ p, focused, onClick }) {
  const isFocus = focused === p.id;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '4px 6px' }}>
      <button
        onClick={() => onClick(p.id)}
        title={p.name}
        style={{
          border: isFocus ? '2px solid var(--gold)' : '1px solid var(--line-2)',
          background: isFocus ? '#f3e9cf' : 'var(--card)',
          borderRadius: 8, padding: '8px 12px', minWidth: 88, cursor: 'pointer', fontFamily: 'var(--serif)'
        }}
      >
        <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{p.name}</div>
        <div className="text-muted" style={{ fontSize: '0.72rem', marginTop: 2 }}>
          {p.birth_date ? (p.birth_date.slice(0, 4) + (p.death_date ? '—' + p.death_date.slice(0, 4) : '') ) : (p.generation_char || '')}
        </div>
      </button>
    </div>
  );
}

export default function Genealogy() {
  const [qs] = useSearchParams();
  const [data, setData] = useState(null);
  const [focused, setFocused] = useState(null);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    api.get('/api/persons/genealogy').then(setData).catch(() => setData({ generations: [], total: 0 }));
  }, []);

  const focus = async (id) => {
    setFocused(id);
    try {
      const p = await api.get(`/api/persons/${id}`);
      setDetail(p);
    } catch (e) { /* ignore */ }
  };

  useEffect(() => {
    if (qs.get('focus')) setFocused(Number(qs.get('focus')));
  }, [qs]);

  if (!data) return <Loading />;
  const generations = data.generations || [];
  if (!generations.length) return <div className="container page"><Empty icon="🌳" text="族谱尚未录入，请联系管理员" /></div>;

  return (
    <div className="container page">
      <PageHead en="FAMILY TREE" title="家族谱系" sub={`由始祖而下，代代相传 · 共 ${data.total || 0} 人 · 点击人物查看详情`} />

      <div className="card" style={{ background: 'linear-gradient(180deg,#fffdf7,#f7f1e4)', overflowX: 'auto' }}>
        {generations.map((g) => (
          <div key={g.id || g.no} style={{ borderBottom: '1px dashed var(--line)', padding: '14px 8px' }}>
            <div className="flex" style={{ alignItems: 'center', marginBottom: 8 }}>
              <span className="badge brown">第{g.no}世</span>
              {g.char && <span className="badge gold" style={{ marginLeft: 6 }}>{g.char}字辈</span>}
              <span className="text-muted" style={{ marginLeft: 'auto', fontSize: '0.85rem' }}>{g.persons.length} 人</span>
            </div>
            <div className="tree-siblings" style={{ justifyContent: 'flex-start' }}>
              {g.persons.length === 0 ? <span className="text-muted" style={{ fontSize: '0.85rem' }}>—</span> :
                g.persons.map((p) => <PersonNode key={p.id} p={p} focused={focused} onClick={focus} />)}
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `${detail.name} · 人物详情` : ''}>
        {detail && (
          <div>
            <div className="flex" style={{ marginBottom: 12 }}>
              {detail.portrait
                ? <img src={detail.portrait} alt={detail.name} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--line)' }} />
                : <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: '1.6rem', color: 'var(--primary-deep)' }}>{detail.name[0]}</div>}
              <div className="grow">
                <div style={{ fontFamily: 'var(--serif)', fontSize: '1.4rem' }}>{detail.name}
                  {detail.is_ancestor && <span className="badge gold">始祖</span>}
                  {detail.is_alive ? <span className="badge green">在世</span> : <span className="badge gray">已故</span>}
                </div>
                <div className="text-muted">
                  {detail.generation_no ? `第${detail.generation_no}世 · ${detail.generation_char}字辈 · ` : ''}
                  {detail.branch_name || ''} {lifeRange(detail)}
                </div>
              </div>
            </div>
            {detail.bio && <p style={{ whiteSpace: 'pre-wrap' }}>{detail.bio}</p>}
            <div className="flex">
              <Link to={`/persons/${detail.id}`} className="btn primary sm">查看完整档案</Link>
              <Link to={`/persons/${detail.id}#family`} className="btn sm">家庭成员</Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
