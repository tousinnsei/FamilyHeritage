import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Loading } from './Basic';

function Node({ p, focused, onClick }) {
  const isFocus = focused === p.id;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '4px 6px' }}>
      <button
        onClick={() => onClick(p.id)}
        title={p.name}
        style={{
          border: isFocus ? '2px solid var(--gold)' : '1px solid var(--line-2)',
          background: isFocus ? '#f3e9cf' : 'var(--card)',
          borderRadius: 8, padding: '6px 10px', minWidth: 76, cursor: 'pointer', fontFamily: 'var(--serif)'
        }}
      >
        <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{p.name}</div>
        <div className="text-muted" style={{ fontSize: '0.7rem', marginTop: 2 }}>
          {p.birth_date ? (String(p.birth_date).slice(0, 4) + (p.death_date ? '—' + String(p.death_date).slice(0, 4) : '')) : (p.generation_char || '')}
        </div>
      </button>
    </div>
  );
}

function Tree({ node, focused, onClick }) {
  if (!node) return null;
  const children = node.children || [];
  return (
    <div className="tree-branch" style={{ textAlign: 'center' }}>
      <Node p={node.person} focused={focused} onClick={onClick} />
      {children.length > 0 && (
        <>
          <div className="tree-conn" />
          <div className="tree-persons" style={{ justifyContent: 'center' }}>
            {children.map((c) => <Tree key={c.person.id} node={c} focused={focused} onClick={onClick} />)}
          </div>
        </>
      )}
    </div>
  );
}

function AncestorChain({ node, focused, onClick }) {
  if (!node) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Node p={node.person} focused={focused} onClick={onClick} />
      {node.parents && node.parents.length > 0 && (
        <>
          <div className="tree-conn" />
          <div className="tree-siblings" style={{ justifyContent: 'center' }}>
            {node.parents.map((par) => <AncestorChain key={par.person.id} node={par} focused={focused} onClick={onClick} />)}
          </div>
        </>
      )}
    </div>
  );
}

// 家庭关系图：祖先 + 本人(含配偶) + 后代
export default function FamilyGraph({ personId }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [detail, setDetail] = useState(null);
  const [focused, setFocused] = useState(personId);

  useEffect(() => {
    setData(null);
    api.get(`/api/persons/${personId}/tree`).then(setData).catch(() => setData(false));
    api.get(`/api/persons/${personId}`).then(setDetail).catch(() => setDetail(null));
  }, [personId]);

  const onClick = (id) => {
    setFocused(id);
    navigate(`/persons/${id}`);
  };

  if (data === false) return <div className="text-muted" style={{ padding: 20, textAlign: 'center' }}>无法生成关系图</div>;
  if (!data || !detail) return <Loading />;

  return (
    <div className="family-tree" style={{ textAlign: 'center' }}>
      {detail.spouses && detail.spouses.length > 0 && (
        <div style={{ marginBottom: 6 }}>
          <div className="tree-siblings" style={{ justifyContent: 'center' }}>
            <Node p={{ ...detail, birth_date: detail.birth_date, death_date: detail.death_date }} focused={focused} onClick={onClick} />
            <span style={{ alignSelf: 'center', color: 'var(--gold)', fontWeight: 700 }}>↕</span>
            {detail.spouses.map((s) => <Node key={s.id} p={s} focused={focused} onClick={onClick} />)}
          </div>
        </div>
      )}
      <div className="tree-row" style={{ gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
        <div>
          <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: 4 }}>↑ 祖 先</div>
          <AncestorChain node={data.ancestors} focused={focused} onClick={onClick} />
        </div>
        {(!detail.spouses || detail.spouses.length === 0) && (
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: 4 }}>本 人</div>
            <Node p={detail} focused={focused} onClick={onClick} />
          </div>
        )}
        <div>
          <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: 4 }}>↓ 后 代</div>
          <Tree node={data.descendants} focused={focused} onClick={onClick} />
        </div>
      </div>
      <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: 12 }}>点击任意人物节点可跳转到该人物详情</div>
    </div>
  );
}
