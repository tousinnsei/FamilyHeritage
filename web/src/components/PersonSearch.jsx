import { useEffect, useRef, useState } from 'react';
import { api } from '../api';

// 人物搜索框：输入姓名关键词实时搜索，点击关联。
// 不允许手动输入人物 ID，必须从搜索结果中选择。
export default function PersonSearch({ value, onSelect, excludeIds = [], placeholder = '搜索人物姓名…' }) {
  const [kw, setKw] = useState('');
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!kw.trim()) { setList([]); return; }
    const t = setTimeout(() => {
      const params = new URLSearchParams({ keyword: kw.trim(), limit: 15 });
      api.get(`/api/persons?${params}`).then((r) => {
        const exclude = new Set(excludeIds);
        setList((r.items || []).filter((p) => !exclude.has(p.id)));
      }).catch(() => setList([]));
    }, 250);
    return () => clearTimeout(t);
  }, [kw, excludeIds]);

  useEffect(() => {
    const h = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div className="person-search" ref={box} style={{ position: 'relative' }}>
      <input
        value={open && value == null ? kw : (list.find((p) => p.id === value)?.name || kw)}
        placeholder={placeholder}
        onChange={(e) => { setKw(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        autoComplete="off"
      />
      {value != null && (
        <button
          type="button"
          className="btn sm ghost"
          style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', padding: '1px 8px', fontSize: '0.75rem' }}
          onClick={() => { onSelect(null); setKw(''); }}
          title="清除选择"
        >×</button>
      )}
      {open && (
        <div style={{ position: 'absolute', zIndex: 30, background: 'var(--card)', border: '1px solid var(--line-2)', borderRadius: 8, marginTop: 4, maxHeight: 220, overflowY: 'auto', width: '100%', boxShadow: 'var(--shadow-lg)' }}>
          {list.length === 0 ? (
            <div className="text-muted" style={{ padding: '10px 14px', fontSize: '0.85rem' }}>
              {kw.trim() ? '未找到匹配人物' : '输入姓名开始搜索'}
            </div>
          ) : list.map((p) => (
            <button
              key={p.id}
              type="button"
              className="flex"
              style={{ width: '100%', textAlign: 'left', padding: '8px 14px', border: 'none', background: 'none', borderBottom: '1px solid var(--line)', gap: 10, cursor: 'pointer' }}
              onClick={() => { onSelect(p); setKw(''); setOpen(false); }}
            >
              {p.portrait
                ? <img src={p.portrait} alt="" style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover' }} />
                : <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', fontSize: '0.8rem', color: 'var(--primary-deep)' }}>{p.name[0]}</span>}
              <span className="grow">
                <strong>{p.name}</strong>
                <span className="text-muted" style={{ fontSize: '0.75rem', marginLeft: 8 }}>
                  {p.generation_no ? `第${p.generation_no}世` : ''}{p.branch_name ? ` · ${p.branch_name}` : ''}
                </span>
              </span>
              {!p.is_alive && <span className="badge gray">已故</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
