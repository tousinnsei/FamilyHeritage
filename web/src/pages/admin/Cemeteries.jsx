import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';
import MapPicker from '../../components/MapPicker';
import PersonSearch from '../../components/PersonSearch';

const EMPTY = { name: '', person_id: '', area: '', plot: '', address: '', lat: '', lng: '', buried_date: '', route_note: '' };

export default function AdminCemeteries() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [showMap, setShowMap] = useState(false);

  // 安葬者管理
  const [burialCem, setBurialCem] = useState(null);
  const [burialPick, setBurialPick] = useState(null);
  const [people, setPeople] = useState([]);

  const load = () => api.get('/api/cemeteries').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => {
    load();
    api.get('/api/persons?limit=500&deceased=1').then((r) => setPeople(r.items || [])).catch(() => {});
  }, []);

  const openNew = () => { setForm(EMPTY); setEditing('new'); setOpen(true); setShowMap(false); };
  const openEdit = (c) => {
    setForm({
      name: c.name, person_id: c.person_id || '', area: c.area || '', plot: c.plot || '', address: c.address || '',
      lat: c.lat ?? '', lng: c.lng ?? '', buried_date: c.buried_date || '', route_note: c.route_note || ''
    });
    setEditing(c.id); setOpen(true);
    setShowMap(c.lat != null && c.lng != null);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setNum = (k) => (e) => setForm({ ...form, [k]: e.target.value === '' ? '' : Number(e.target.value) });

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.err('请填写墓地名称'); return; }
    const payload = {
      ...form,
      person_id: form.person_id ? Number(form.person_id) : null,
      lat: form.lat === '' ? null : Number(form.lat),
      lng: form.lng === '' ? null : Number(form.lng)
    };
    try {
      if (editing === 'new') { await api.post('/api/cemeteries', payload); toast.ok('墓地已创建'); }
      else { await api.put(`/api/cemeteries/${editing}`, payload); toast.ok('已保存'); }
      setOpen(false); load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (c) => {
    if (!window.confirm(`确定删除墓地「${c.name}」？`)) return;
    try { await api.del(`/api/cemeteries/${c.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  const addBurial = async () => {
    if (!burialPick) { toast.err('请选择安葬者'); return; }
    try {
      await api.post(`/api/cemeteries/${burialCem.id}/burials`, { person_id: burialPick.id });
      toast.ok('已添加安葬者');
      setBurialCem(null); setBurialPick(null);
      load();
    } catch (err) { toast.err(err.message); }
  };

  const removeBurial = async (cemId, pid, name) => {
    if (!window.confirm(`将「${name}」从该墓地移除？`)) return;
    try {
      await api.del(`/api/cemeteries/${cemId}/burials/${pid}`);
      toast.ok('已移除');
      load();
    } catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 墓地管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>墓地管理</h1>
        <button className="btn primary" onClick={openNew}>+ 新增墓地</button>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="🪦" text="暂无墓地数据" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>名称</th><th>安葬者</th><th>区域/墓穴</th><th>地址</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{(c.burials || []).map((b) => b.name).join('、') || '—'}</td>
                  <td className="text-muted">{c.area || ''}{c.plot ? ` / ${c.plot}` : ''}</td>
                  <td className="text-muted" style={{ maxWidth: 220, whiteSpace: 'normal' }}>{c.address || '—'}</td>
                  <td>
                    <button className="btn sm ghost" onClick={() => setBurialCem(c)}>安葬者</button>
                    <button className="btn sm ghost" onClick={() => openEdit(c)} style={{ marginLeft: 6 }}>编辑</button>
                    <button className="btn sm danger" onClick={() => remove(c)} style={{ marginLeft: 6 }}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing === 'new' ? '新增墓地' : '编辑墓地'} wide>
        <form onSubmit={save} className="form-grid">
          <div className="field"><label>名称 *</label><input value={form.name} onChange={set('name')} required /></div>
          <div className="field">
            <label>主要安葬者</label>
            <select value={form.person_id} onChange={set('person_id')}>
              <option value="">不指定</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field"><label>区域</label><input value={form.area} onChange={set('area')} /></div>
          <div className="field"><label>墓穴号</label><input value={form.plot} onChange={set('plot')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>地址</label><input value={form.address} onChange={set('address')} /></div>
          <div className="field"><label>纬度</label><input type="number" step="any" value={form.lat} onChange={setNum('lat')} /></div>
          <div className="field"><label>经度</label><input type="number" step="any" value={form.lng} onChange={setNum('lng')} /></div>
          <div className="field"><label>安葬日期</label><input type="date" value={form.buried_date} onChange={set('buried_date')} /></div>
          <div className="field">
            <label>地图选点</label>
            <div className="flex" style={{ gap: 8 }}>
              <button type="button" className={`btn sm ${showMap ? 'primary' : 'ghost'}`} onClick={() => setShowMap(!showMap)}>
                {showMap ? '收起地图' : '🗺️ 在地图上选点'}
              </button>
              {form.lat !== '' && form.lng !== '' && <span className="text-muted" style={{ alignSelf: 'center', fontSize: '0.8rem' }}>{form.lat}, {form.lng}</span>}
            </div>
          </div>
          {showMap && (
            <div style={{ gridColumn: '1 / -1' }}>
              <MapPicker
                value={form.lat !== '' && form.lng !== '' ? { lat: Number(form.lat), lng: Number(form.lng) } : null}
                onChange={(lat, lng) => setForm({ ...form, lat: String(lat), lng: String(lng) })}
                height={260}
              />
              <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>点击地图即可设置墓地坐标，无需手动填写经纬度。</p>
            </div>
          )}
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>路线说明</label><textarea value={form.route_note} onChange={set('route_note')} rows={3} /></div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">保存</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!burialCem} onClose={() => setBurialCem(null)} title={`管理安葬者 · ${burialCem ? burialCem.name : ''}`} wide>
        {burialCem && (
          <div>
            <div className="field mb-16">
              <label>搜索并添加安葬者</label>
              <div className="flex" style={{ gap: 8 }}>
                <div className="grow"><PersonSearch value={burialPick ? burialPick.id : null} onSelect={setBurialPick} placeholder="输入姓名搜索…" /></div>
                <button type="button" className="btn primary" onClick={addBurial}>添加</button>
              </div>
            </div>
            {(burialCem.burials || []).length === 0 ? <div className="text-muted">暂无安葬者</div> : (
              <table className="tbl">
                <tbody>
                  {(burialCem.burials || []).map((b) => (
                    <tr key={b.person_id}>
                      <td><strong>{b.name}</strong></td>
                      <td className="text-muted">{b.buried_date ? String(b.buried_date).slice(0, 10) : ''}</td>
                      <td style={{ width: 70 }}><button className="btn sm danger" onClick={() => removeBurial(burialCem.id, b.person_id, b.name)}>移除</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
