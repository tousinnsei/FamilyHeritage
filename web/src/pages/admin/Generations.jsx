import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';

const EMPTY = { no: '', char: '', char_explanation: '' };

export default function AdminGenerations() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => api.get('/api/generations').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditing('new'); setOpen(true); };
  const openEdit = (g) => { setForm({ no: g.no, char: g.char, char_explanation: g.char_explanation || '' }); setEditing(g.id); setOpen(true); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.no || !form.char) { toast.err('请填写世代号和字辈字'); return; }
    try {
      if (editing === 'new') { await api.post('/api/generations', { ...form, no: Number(form.no) }); toast.ok('世代已创建'); }
      else { await api.put(`/api/generations/${editing}`, { ...form, no: Number(form.no) }); toast.ok('已保存'); }
      setOpen(false); load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (g) => {
    if (!window.confirm(`确定删除第${g.no}世「${g.char}」字辈？`)) return;
    try { await api.del(`/api/generations/${g.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 字辈管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>字辈管理</h1>
        <button className="btn primary" onClick={openNew}>+ 新增世代</button>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📜" text="暂无字辈数据" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>世代</th><th>字辈</th><th>释义</th><th>人数</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((g) => (
                <tr key={g.id}>
                  <td><strong>第{g.no}世</strong></td>
                  <td style={{ fontFamily: 'var(--serif)', fontSize: '1.2rem', color: 'var(--primary-deep)' }}>{g.char}</td>
                  <td className="text-muted">{g.char_explanation || '—'}</td>
                  <td>{g.person_count ?? 0}</td>
                  <td>
                    <button className="btn sm ghost" onClick={() => openEdit(g)}>编辑</button>
                    <button className="btn sm danger" onClick={() => remove(g)} style={{ marginLeft: 6 }}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing === 'new' ? '新增世代' : '编辑世代'}>
        <form onSubmit={save} className="form-grid">
          <div className="field"><label>世代序号 *</label><input type="number" min="1" value={form.no} onChange={set('no')} required /></div>
          <div className="field"><label>字辈字 *</label><input maxLength={1} value={form.char} onChange={set('char')} required /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>字辈释义</label><textarea value={form.char_explanation} onChange={set('char_explanation')} /></div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">保存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
