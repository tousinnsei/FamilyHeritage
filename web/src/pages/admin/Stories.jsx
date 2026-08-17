import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';
import PersonSearch from '../../components/PersonSearch';

const EMPTY = { title: '', author: '', story_date: '', content: '' };

export default function AdminStories() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [picked, setPicked] = useState(null);   // 关联人物（单个，新增/编辑选择）
  const [keyword, setKeyword] = useState('');

  const load = () => api.get('/api/stories').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(load, [keyword]);

  const openNew = () => { setForm(EMPTY); setPicked(null); setEditing('new'); setOpen(true); };
  const openEdit = (s) => {
    setForm({
      title: s.title, author: s.author || '', story_date: s.story_date || '', content: s.content || ''
    });
    setPicked(null);
    setEditing(s.id); setOpen(true);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.err('请填写故事标题'); return; }
    const payload = {
      title: form.title, author: form.author, story_date: form.story_date || null,
      content: form.content, person_ids: picked ? [picked.id] : []
    };
    try {
      if (editing === 'new') { await api.post('/api/stories', payload); toast.ok('故事已创建'); }
      else { await api.put(`/api/stories/${editing}`, payload); toast.ok('已保存'); }
      setOpen(false); load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (s) => {
    if (!window.confirm(`确定删除故事「${s.title}」？`)) return;
    try { await api.del(`/api/stories/${s.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 故事管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>家族故事</h1>
        <button className="btn primary" onClick={openNew}>+ 新增故事</button>
      </div>

      <div className="card mb-16">
        <div className="flex" style={{ gap: 12 }}>
          <div className="searchbox grow"><input placeholder="搜索故事标题…" value={keyword} onChange={(e) => setKeyword(e.target.value)} /></div>
        </div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📖" text="暂无故事" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>标题</th><th>作者</th><th>日期</th><th>关联人物</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.title}</strong></td>
                  <td>{s.author || '—'}</td>
                  <td className="text-muted">{s.story_date ? String(s.story_date).slice(0, 10) : '—'}</td>
                  <td className="text-muted">{s.persons_text || '—'}</td>
                  <td>
                    <button className="btn sm ghost" onClick={() => openEdit(s)}>编辑</button>
                    <button className="btn sm danger" onClick={() => remove(s)} style={{ marginLeft: 6 }}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing === 'new' ? '新增故事' : '编辑故事'} wide>
        <form onSubmit={save} className="form-grid">
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>标题 *</label><input value={form.title} onChange={set('title')} required /></div>
          <div className="field"><label>作者</label><input value={form.author} onChange={set('author')} /></div>
          <div className="field"><label>日期</label><input type="date" value={form.story_date} onChange={set('story_date')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>关联人物（搜索选择）</label>
            <PersonSearch value={picked ? picked.id : null} onSelect={setPicked} placeholder="输入姓名搜索…" />
            {picked && <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>已选：{picked.name}</div>}
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>故事内容 *</label><textarea value={form.content} onChange={set('content')} rows={8} required /></div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">保存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
