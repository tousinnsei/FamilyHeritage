import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import PersonCard from '../components/PersonCard';

export default function Persons() {
  const [items, setItems] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [gen, setGen] = useState('');
  const [branch, setBranch] = useState('');
  const [gens, setGens] = useState([]);
  const [branches, setBranches] = useState([]);
  const [alive, setAlive] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/api/generations').then((r) => setGens(r.items || [])).catch(() => {});
    api.get('/api/branches').then((r) => setBranches(r.items || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ page, limit: 24 });
    if (keyword) params.set('keyword', keyword);
    if (gen) params.set('gen', gen);
    if (branch) params.set('branch_id', branch);
    if (alive) params.set('alive', alive);
    setItems(null);
    api.get(`/api/persons?${params}`)
      .then((r) => { setItems(r.items); setTotal(r.total); })
      .catch(() => setItems([]));
  }, [keyword, gen, branch, alive, page]);

  const totalPages = Math.max(1, Math.ceil(total / 24));

  return (
    <div className="container page">
      <PageHead en="PERSON ARCHIVES" title="人物档案" sub="每一位族人，都是家族历史的一部分" />

      <div className="card mb-16">
        <div className="flex flex-wrap">
          <div className="searchbox grow" style={{ minWidth: 220 }}>
            <input placeholder="搜索姓名、字、号…" value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }} />
          </div>
          <select value={gen} onChange={(e) => { setGen(e.target.value); setPage(1); }}>
            <option value="">全部世代</option>
            {gens.map((g) => <option key={g.id} value={g.id}>第{g.no}世 · {g.char}字辈</option>)}
          </select>
          <select value={branch} onChange={(e) => { setBranch(e.target.value); setPage(1); }}>
            <option value="">全部房支</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={alive} onChange={(e) => { setAlive(e.target.value); setPage(1); }}>
            <option value="">全部状态</option>
            <option value="1">在世</option>
            <option value="0">已故</option>
          </select>
        </div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? (
        <Empty icon="👥" text="未找到相关人物" />
      ) : (
        <>
          <div className="text-muted mb-8">共 {total} 位人物</div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))' }}>
            {items.map((p) => <PersonCard key={p.id} p={p} />)}
          </div>
          <div className="flex" style={{ justifyContent: 'center', marginTop: 24 }}>
            <button className="btn sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</button>
            <span className="text-muted" style={{ margin: '0 10px' }}>第 {page} / {totalPages} 页</span>
            <button className="btn sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>下一页</button>
          </div>
        </>
      )}
    </div>
  );
}
