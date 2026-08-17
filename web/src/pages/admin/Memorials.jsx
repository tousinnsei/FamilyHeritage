import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';
import PersonSearch from '../../components/PersonSearch';

export default function AdminMemorials() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', epitaph: '', is_published: 1 });
  const [picked, setPicked] = useState(null);   // 逝者

  const load = () => api.get('/api/memorials?admin=1').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setForm({ title: '', epitaph: '', is_published: 1 });
    setPicked(null);
    setEditing('new'); setOpen(true);
  };
  const openEdit = (m) => {
    setForm({ title: m.title, epitaph: m.epitaph || '', is_published: m.is_published ? 1 : 0 });
    setPicked(null);
    setEditing(m.id); setOpen(true);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const payload = { title: form.title || '永远铭记', epitaph: form.epitaph, is_published: form.is_published ? 1 : 0 };
    try {
      if (editing === 'new') {
        if (!picked) { toast.err('请选择逝者'); return; }
        await api.post('/api/memorials', { ...payload, person_id: picked.id });
        toast.ok('纪念页已创建，逝者状态已标记为已故');
      } else {
        await api.put(`/api/memorials/${editing}`, payload);
        toast.ok('已保存');
      }
      setOpen(false); load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (m) => {
    if (!window.confirm(`确定删除纪念页「${m.title}」？该操作不可恢复。`)) return;
    try { await api.del(`/api/memorials/${m.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 纪念管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>逝者纪念</h1>
        <button className="btn primary" onClick={openNew}>+ 新建纪念页</button>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="🕊️" text="暂无纪念页" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>逝者</th><th>纪念标题</th><th>生卒</th><th>烛光</th><th>留言</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id}>
                  <td><Link to={`/memorials/${m.id}`} target="_blank" rel="noreferrer"><strong>{m.name}</strong></Link></td>
                  <td>{m.title}</td>
                  <td className="text-muted">{m.birth_date ? String(m.birth_date).slice(0, 10) : '?'} — {m.death_date ? String(m.death_date).slice(0, 10) : ''}</td>
                  <td>{m.candle_count} 🕯️</td>
                  <td>{m.message_count} 条</td>
                  <td>{m.is_published ? <span className="badge green">已发布</span> : <span className="badge gray">草稿</span>}</td>
                  <td>
                    <button className="btn sm ghost" onClick={() => openEdit(m)}>编辑</button>
                    <button className="btn sm danger" onClick={() => remove(m)} style={{ marginLeft: 6 }}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing === 'new' ? '新建纪念页' : '编辑纪念页'} wide>
        <form onSubmit={save} className="form-grid">
          {editing === 'new' && (
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>选择逝者（搜索姓名）*</label>
              <PersonSearch value={picked ? picked.id : null} onSelect={setPicked} placeholder="输入姓名搜索已故人物…" />
              {picked && <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>已选：{picked.name}</div>}
            </div>
          )}
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>纪念标题</label><input value={form.title} onChange={set('title')} placeholder="如：永远铭记" /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>碑文 / 悼词</label><textarea value={form.epitaph} onChange={set('epitaph')} rows={4} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>发布状态</label>
            <select value={form.is_published} onChange={set('is_published')}>
              <option value={1}>已发布（前台可见）</option><option value={0}>草稿（仅后台可见）</option>
            </select>
          </div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">保存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
