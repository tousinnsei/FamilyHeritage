import { useEffect, useRef, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import PersonSearch from '../../components/PersonSearch';

export default function AdminPhotos() {
  const toast = useToast();
  const fileRef = useRef(null);
  const [items, setItems] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const [form, setForm] = useState({ title: '', date: '', place: '', photographer: '', description: '' });
  const [picked, setPicked] = useState(null);

  const load = () => api.get('/api/photos?limit=40').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 15 * 1024 * 1024) { toast.err('文件过大（>15MB）'); return; }
    setPreview(URL.createObjectURL(f));
  };

  const upload = async (e) => {
    e.preventDefault();
    const f = fileRef.current?.files?.[0];
    if (!f) { toast.err('请选择照片文件'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', f);
      fd.append('kind', 'image');
      const up = await api.upload('/api/upload', fd);
      await api.post('/api/photos', { ...form, file_path: up.path, person_ids: picked ? [picked.id] : [] });
      toast.ok('照片上传成功');
      setForm({ title: '', date: '', place: '', photographer: '', description: '' });
      setPicked(null);
      setPreview(''); fileRef.current.value = '';
      load();
    } catch (err) { toast.err(err.message); }
    finally { setUploading(false); }
  };

  const remove = async (p) => {
    if (!window.confirm('确定删除这张照片？')) return;
    try { await api.del(`/api/photos/${p.id}`); toast.ok('已删除'); load(); }
    catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 照片管理</div>
      <h1 style={{ marginTop: 0 }}>照片管理</h1>

      <div className="card mb-16">
        <h3 style={{ marginTop: 0 }}>上传新照片</h3>
        <form onSubmit={upload} className="form-grid">
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>选择照片文件 *</label>
            <input type="file" accept="image/*" ref={fileRef} onChange={pickFile} />
            {preview && <img src={preview} alt="预览" style={{ width: 200, marginTop: 8, borderRadius: 8 }} />}
          </div>
          <div className="field"><label>标题</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="field"><label>拍摄日期</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          <div className="field"><label>拍摄地点</label><input value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} /></div>
          <div className="field"><label>摄影者</label><input value={form.photographer} onChange={(e) => setForm({ ...form, photographer: e.target.value })} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>关联人物（搜索选择）</label>
            <PersonSearch value={picked ? picked.id : null} onSelect={setPicked} placeholder="输入姓名搜索…" />
            {picked && <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>已选：{picked.name}</div>}
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>说明</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="btn primary" disabled={uploading}>{uploading ? '上传中…' : '上传'}</button>
          </div>
        </form>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📷" text="暂无照片" /> : (
        <div className="photo-grid">
          {items.map((p) => (
            <div key={p.id} className="photo-card">
              <img src={p.file_path} alt={p.title || '照片'} loading="lazy" />
              <div className="cap">
                <div>{p.title || '未命名照片'}</div>
                {p.persons_text && <div className="text-muted" style={{ fontSize: '0.75rem' }}>{p.persons_text}</div>}
                <button className="btn sm danger" style={{ marginTop: 4, fontSize: '0.7rem', padding: '2px 8px' }} onClick={() => remove(p)}>删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
