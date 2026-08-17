import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';

const EMPTY = { name: '', ancestor_person_id: '', description: '' };

export default function AdminBranches() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [people, setPeople] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => api.get('/api/branches').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => {
    load();
    api.get('/api/persons?limit=500').then((r) => setPeople(r.items || [])).catch(() => {});
  }, []);

  const openNew = () => { setForm(EMPTY); setEditing('new'); setOpen(true); };
  const openEdit = (b) => { setForm({ name: b.name, ancestor_person_id: b.ancestor_person_id || '', description: b.description || '' }); setEditing(b.id); setOpen(true); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setNum = (k) => (e) => setForm({ ...form, [k]: e.target.value ? Number(e.target.value) : '' });

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.err('请填写房支名称'); return; }
    try {
      if (editing === 'new') { await api.post('/api/branches', form); toast.ok('房支已创建'); }
      else { await api.put(`/api/branches/${editing}`, form); toast.ok('已保存'); }
      setOpen(false); load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (b) => {
    if (!window.confirm(`确定删除房支「${b.name}」？`)) return;
    try { await api.del(`/api/branches/${b.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 房支管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>房支管理</h1>
        <button className="btn primary" onClick={openNew}>+ 新增房支</button>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="🏘️" text="暂无房支数据" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>名称</th><th>始祖</th><th>人数</th><th>简介</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.name}</strong></td>
                  <td>{b.ancestor_name || '—'}</td>
                  <td>{b.person_count ?? 0}</td>
                  <td className="text-muted" style={{ maxWidth: 260, whiteSpace: 'normal' }}>{b.description || '—'}</td>
                  <td>
                    <button className="btn sm ghost" onClick={() => openEdit(b)}>编辑</button>
                    <button className="btn sm danger" onClick={() => remove(b)} style={{ marginLeft: 6 }}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing === 'new' ? '新增房支' : '编辑房支'}>
        <form onSubmit={save} className="form-grid">
          <div className="field"><label>房支名称 *</label><input value={form.name} onChange={set('name')} required /></div>
          <div className="field">
            <label>始祖</label>
            <select value={form.ancestor_person_id} onChange={setNum('ancestor_person_id')}>
              <option value="">不指定</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>简介</label><textarea value={form.description} onChange={set('description')} /></div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">保存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
