import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';
import PersonSearch from '../../components/PersonSearch';

const EMPTY = { title: '', from_place: '', to_place: '', migrate_year: '', migrate_date: '', reason: '', description: '' };

export default function AdminMigrations() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [picked, setPicked] = useState(null);

  const load = () => api.get('/api/migrations').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setPicked(null); setEditing('new'); setOpen(true); };
  const openEdit = (m) => {
    setForm({
      title: m.title || '', from_place: m.from_place || '', to_place: m.to_place || '',
      migrate_year: m.migrate_year || '', migrate_date: m.migrate_date || '',
      reason: m.reason || '', description: m.description || ''
    });
    setPicked(null);
    setEditing(m.id); setOpen(true);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setNum = (k) => (e) => setForm({ ...form, [k]: e.target.value ? Number(e.target.value) : '' });

  const save = async (e) => {
    e.preventDefault();
    if (!form.from_place && !form.to_place) { toast.err('请填写出发地或目的地'); return; }
    const payload = {
      title: form.title || `${form.from_place || '?'} → ${form.to_place || '?'}`,
      from_place: form.from_place, to_place: form.to_place,
      migrate_year: form.migrate_year || null, migrate_date: form.migrate_date || null,
      reason: form.reason, description: form.description,
      person_ids: picked ? [picked.id] : []
    };
    try {
      if (editing === 'new') { await api.post('/api/migrations', payload); toast.ok('迁徙记录已创建'); }
      else { await api.put(`/api/migrations/${editing}`, payload); toast.ok('已保存'); }
      setOpen(false); load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (m) => {
    if (!window.confirm(`确定删除迁徙记录「${m.title}」？`)) return;
    try { await api.del(`/api/migrations/${m.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 迁徙管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>家族迁徙</h1>
        <button className="btn primary" onClick={openNew}>+ 新增迁徙</button>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="🚶" text="暂无迁徙记录" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>时间</th><th>迁徙路线</th><th>原因</th><th>关联人物</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id}>
                  <td>{m.migrate_year || '?'}</td>
                  <td><strong>{m.title}</strong></td>
                  <td className="text-muted" style={{ maxWidth: 220, whiteSpace: 'normal' }}>{m.reason || '—'}</td>
                  <td className="text-muted">{m.persons_text || '—'}</td>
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

      <Modal open={open} onClose={() => setOpen(false)} title={editing === 'new' ? '新增迁徙' : '编辑迁徙'} wide>
        <form onSubmit={save} className="form-grid">
          <div className="field"><label>出发地 *</label><input value={form.from_place} onChange={set('from_place')} placeholder="如：四川宜宾" /></div>
          <div className="field"><label>目的地 *</label><input value={form.to_place} onChange={set('to_place')} placeholder="如：云南昆明" /></div>
          <div className="field"><label>年份</label><input type="number" value={form.migrate_year} onChange={setNum('migrate_year')} /></div>
          <div className="field"><label>具体日期</label><input type="date" value={form.migrate_date} onChange={set('migrate_date')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>关联人物（搜索选择）</label>
            <PersonSearch value={picked ? picked.id : null} onSelect={setPicked} placeholder="输入姓名搜索…" />
            {picked && <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>已选：{picked.name}</div>}
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>迁徙原因</label><input value={form.reason} onChange={set('reason')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>详细描述</label><textarea value={form.description} onChange={set('description')} rows={5} /></div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">保存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
