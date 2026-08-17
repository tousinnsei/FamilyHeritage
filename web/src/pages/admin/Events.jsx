import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';
import PersonSearch from '../../components/PersonSearch';

const EMPTY = { title: '', event_type: '其他', event_year: '', event_date: '', event_place: '', description: '', credibility: '待确认' };

export default function AdminEvents() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [types, setTypes] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [picked, setPicked] = useState(null);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    api.get('/api/events/types').then(setTypes).catch(() => {});
  }, []);

  const load = () => {
    const params = new URLSearchParams({ limit: 50 });
    if (keyword) params.set('keyword', keyword);
    api.get(`/api/events?${params}`).then((r) => setItems(r.items || [])).catch(() => setItems([]));
  };
  useEffect(load, [keyword]);

  const openNew = () => { setForm(EMPTY); setPicked(null); setEditing('new'); setOpen(true); };
  const openEdit = async (e) => {
    setForm({
      title: e.title, event_type: e.event_type || '其他', event_year: e.event_year || '',
      event_date: e.event_date || '', event_place: e.event_place || '', description: e.description || '', credibility: e.credibility || '待确认'
    });
    setPicked(null);
    setEditing(e.id); setOpen(true);
    try {
      const d = await api.get(`/api/events/${e.id}`);
      if (d.persons && d.persons.length) setPicked({ id: d.persons[0].id, name: d.persons[0].name });
    } catch (err) { /* 忽略详情加载失败 */ }
  };
  const set = (k) => (ev) => setForm({ ...form, [k]: ev.target.value });
  const setNum = (k) => (ev) => setForm({ ...form, [k]: ev.target.value ? Number(ev.target.value) : '' });

  const save = async (ev) => {
    ev.preventDefault();
    if (!form.title.trim()) { toast.err('请填写事件标题'); return; }
    const payload = { ...form, event_year: form.event_year || null, person_ids: picked ? [picked.id] : [] };
    try {
      if (editing === 'new') { await api.post('/api/events', payload); toast.ok('事件已创建'); }
      else { await api.put(`/api/events/${editing}`, payload); toast.ok('已保存'); }
      setOpen(false); load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (e) => {
    if (!window.confirm(`确定删除事件「${e.title}」？`)) return;
    try { await api.del(`/api/events/${e.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 事件管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>大事记管理</h1>
        <button className="btn primary" onClick={openNew}>+ 新增事件</button>
      </div>

      <div className="card mb-16">
        <div className="searchbox"><input placeholder="搜索事件…" value={keyword} onChange={(e) => setKeyword(e.target.value)} /></div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📅" text="暂无事件" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>时间</th><th>标题</th><th>类型</th><th>地点</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id}>
                  <td>{e.event_year || '?'}</td>
                  <td><strong>{e.title}</strong></td>
                  <td><span className="badge brown">{e.event_type}</span></td>
                  <td className="text-muted">{e.event_place || '—'}</td>
                  <td>
                    <button className="btn sm ghost" onClick={() => openEdit(e)}>编辑</button>
                    <button className="btn sm danger" onClick={() => remove(e)} style={{ marginLeft: 6 }}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing === 'new' ? '新增事件' : '编辑事件'} wide>
        <form onSubmit={save} className="form-grid">
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>标题 *</label><input value={form.title} onChange={set('title')} required /></div>
          <div className="field">
            <label>类型</label>
            <select value={form.event_type} onChange={set('event_type')}>
              {types.length ? types.map((t) => <option key={t} value={t}>{t}</option>) : <option value="其他">其他</option>}
            </select>
          </div>
          <div className="field"><label>年份</label><input type="number" value={form.event_year} onChange={setNum('event_year')} /></div>
          <div className="field"><label>具体日期</label><input type="date" value={form.event_date} onChange={set('event_date')} /></div>
          <div className="field"><label>地点</label><input value={form.event_place} onChange={set('event_place')} /></div>
          <div className="field"><label>可信度</label><input value={form.credibility} onChange={set('credibility')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>关联人物（搜索选择）</label>
            <PersonSearch value={picked ? picked.id : null} onSelect={setPicked} placeholder="输入姓名搜索…" />
            {picked && <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>已选：{picked.name}</div>}
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>详情</label><textarea value={form.description} onChange={set('description')} rows={4} /></div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">保存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
