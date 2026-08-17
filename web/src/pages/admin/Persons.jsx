import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, lifeRange } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';

export default function AdminPersons() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [gens, setGens] = useState([]);
  const [branches, setBranches] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [gender, setGender] = useState('');
  const [alive, setAlive] = useState('');
  const [deceased, setDeceased] = useState('');
  const [gen, setGen] = useState('');
  const [branchId, setBranchId] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [removing, setRemoving] = useState(null);   // 待删除人物
  const [delInfo, setDelInfo] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    const params = new URLSearchParams({ page, limit: 20 });
    if (keyword) params.set('keyword', keyword);
    if (gender) params.set('gender', gender);
    if (alive) params.set('alive', alive);
    if (deceased) params.set('deceased', deceased);
    if (gen) params.set('gen', gen);
    if (branchId) params.set('branch_id', branchId);
    api.get(`/api/persons?${params}`).then((r) => { setItems(r.items); setTotal(r.total); }).catch(() => setItems([]));
  };
  useEffect(load, [keyword, gender, alive, deceased, gen, branchId, page]);

  useEffect(() => {
    api.get('/api/generations').then((r) => setGens(r.items || [])).catch(() => {});
    api.get('/api/branches').then((r) => setBranches(r.items || [])).catch(() => {});
  }, []);

  const askRemove = async (p) => {
    setRemoving(p);
    try {
      const info = await api.get(`/api/persons/${p.id}/delete-info`);
      setDelInfo(info);
    } catch (err) {
      toast.err(err.message);
      setRemoving(null);
    }
  };

  const remove = async () => {
    if (!removing) return;
    setDeleting(true);
    try {
      await api.del(`/api/persons/${removing.id}`);
      toast.ok('已删除（软删除，可在修订记录中追溯）');
      setRemoving(null);
      load();
    } catch (err) { toast.err(err.message); }
    finally { setDeleting(false); }
  };

  const infoRows = delInfo ? [
    ['家庭关系', delInfo.relationships], ['人生经历', delInfo.life_events], ['成就', delInfo.achievements],
    ['照片', delInfo.photos], ['家族事件', delInfo.events], ['家族故事', delInfo.stories],
    ['纪念档案', delInfo.memorials], ['墓地', delInfo.cemeteries]
  ] : [];

  return (
    <div>
      <div className="crumbs">后台 / 人物管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>人物管理</h1>
        <Link to="/admin/persons/new" className="btn primary">+ 新建人物</Link>
      </div>

      <div className="card mb-16">
        <div className="flex flex-wrap" style={{ gap: 12 }}>
          <div className="searchbox grow" style={{ minWidth: 220 }}>
            <input placeholder="搜索姓名 / 字 / 号…" value={keyword}
              onChange={(e) => { setKeyword(e.target.value); setPage(1); }} />
          </div>
          <select value={gender} onChange={(e) => { setGender(e.target.value); setPage(1); }}>
            <option value="">全部性别</option><option value="男">男</option><option value="女">女</option>
          </select>
          <select value={alive} onChange={(e) => { setAlive(e.target.value); setPage(1); }}>
            <option value="">全部状态</option><option value="1">在世</option>
          </select>
          <select value={deceased} onChange={(e) => { setDeceased(e.target.value); setPage(1); }}>
            <option value="">全部状态</option><option value="1">已故</option>
          </select>
          <select value={gen} onChange={(e) => { setGen(e.target.value); setPage(1); }}>
            <option value="">全部世代</option>
            {gens.map((g) => <option key={g.id} value={g.no}>第{g.no}世 · {g.char}字辈</option>)}
          </select>
          <select value={branchId} onChange={(e) => { setBranchId(e.target.value); setPage(1); }}>
            <option value="">全部房支</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <span className="text-muted" style={{ alignSelf: 'center', fontSize: '0.85rem' }}>共 {total} 人</span>
        </div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="👥" text="暂无匹配人物" /> : (
        <>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>姓名</th><th>性别</th><th>生卒</th><th>世代</th><th>房支</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/persons/${p.id}`} target="_blank" rel="noreferrer"><strong>{p.name}</strong></Link>
                      {p.alias_name && <span className="text-muted" style={{ fontSize: '0.8rem' }}>（{p.alias_name}）</span>}
                    </td>
                    <td>{p.gender === '女' ? '女' : '男'}</td>
                    <td className="text-muted">{lifeRange(p) || '—'}</td>
                    <td>{p.generation_no ? `第${p.generation_no}世` : '—'}</td>
                    <td>{p.branch_name || '—'}</td>
                    <td>
                      {p.is_ancestor && <span className="badge gold">始祖</span>}
                      {p.is_deceased ? <span className="badge gray">已故</span> : <span className="badge green">在世</span>}
                    </td>
                    <td>
                      <Link className="btn sm ghost" to={`/persons/${p.id}`} target="_blank" rel="noreferrer">查看</Link>
                      <Link className="btn sm" to={`/admin/persons/${p.id}/edit`} style={{ marginLeft: 6 }}>编辑</Link>
                      <Link className="btn sm ghost" to={`/admin/persons/${p.id}/edit`} style={{ marginLeft: 6 }}>关系</Link>
                      <button className="btn sm danger" onClick={() => askRemove(p)} style={{ marginLeft: 6 }}>删除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex" style={{ justifyContent: 'center', marginTop: 16 }}>
            <button className="btn sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</button>
            <span className="text-muted" style={{ margin: '0 10px' }}>第 {page} / {Math.max(1, Math.ceil(total / 20))} 页</span>
            <button className="btn sm" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(page + 1)}>下一页</button>
          </div>
        </>
      )}

      <Modal open={!!removing} onClose={() => setRemoving(null)} title="确认删除人物">
        {delInfo && (
          <div>
            <p>确定要删除人物「<strong>{delInfo.name}</strong>」吗？删除为软删除，其关联数据不会一并删除。</p>
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>该人物关联以下数据（删除后这些数据仍会保留在数据库中）：</p>
            <div className="tbl-wrap" style={{ margin: '8px 0 16px' }}>
              <table className="tbl"><tbody>
                {infoRows.map(([label, n]) => (
                  <tr key={label}><td>{label}</td><td style={{ textAlign: 'right' }}>{n} 条</td></tr>
                ))}
              </tbody></table>
            </div>
            <div className="flex" style={{ justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn ghost" onClick={() => setRemoving(null)}>取消</button>
              <button type="button" className="btn danger" onClick={remove} disabled={deleting}>{deleting ? '删除中…' : '确认删除'}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
