import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';

const REL_TYPES = ['father', 'mother', 'child', 'spouse', 'sibling'];
const REL_LABEL = { father: '父亲', mother: '母亲', child: '子女', spouse: '配偶', sibling: '兄弟姐妹' };

export default function AdminRelations() {
  const toast = useToast();
  const [people, setPeople] = useState([]);
  const [rels, setRels] = useState(null);
  const [form, setForm] = useState({ person_a_id: '', relation_type: 'father', relation_label: '父亲', person_b_id: '', symmetric: 1 });
  const [open, setOpen] = useState(false);

  const load = () => {
    api.get('/api/relationships').then((r) => setRels(r.items || [])).catch(() => setRels([]));
  };
  useEffect(() => {
    api.get('/api/persons?limit=500').then((r) => setPeople(r.items || [])).catch(() => {});
    load();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const changeType = (e) => {
    const t = e.target.value;
    setForm({ ...form, relation_type: t, relation_label: REL_LABEL[t] || t });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.person_a_id || !form.person_b_id) { toast.err('请选择两位人物'); return; }
    if (form.person_a_id === form.person_b_id) { toast.err('不能与自己建立关系'); return; }
    try {
      await api.post('/api/relationships', {
        person_a_id: Number(form.person_a_id),
        person_b_id: Number(form.person_b_id),
        relation_type: form.relation_type,
        relation_label: form.relation_label || form.relation_type,
        symmetric: form.symmetric === '1' || form.symmetric === 1
      });
      toast.ok('关系已建立');
      setOpen(false);
      setForm({ person_a_id: '', relation_type: 'father', relation_label: '父亲', person_b_id: '', symmetric: 1 });
      load();
    } catch (err) { toast.err(err.message); }
  };

  const remove = async (r) => {
    if (!window.confirm('确定删除这条关系？')) return;
    try {
      await api.del(`/api/relationships/${r.id}`);
      toast.ok('已删除');
      load();
    } catch (err) { toast.err(err.message); }
  };

  const name = (id) => people.find((p) => p.id === id)?.name || `#${id}`;

  return (
    <div>
      <div className="crumbs">后台 / 关系管理</div>
      <div className="flex-between">
        <h1 style={{ marginTop: 0 }}>家庭关系管理</h1>
        <button className="btn primary" onClick={() => setOpen(true)}>+ 建立关系</button>
      </div>

      {!rels ? <Loading /> : rels.length === 0 ? <Empty icon="🧬" text="暂无关系记录" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>人物</th><th>关系</th><th>关联人物</th><th>操作</th></tr></thead>
            <tbody>
              {rels.map((r) => (
                <tr key={r.id}>
                  <td><Link to={`/persons/${r.person_a_id}`} target="_blank" rel="noreferrer"><strong>{name(r.person_a_id)}</strong></Link></td>
                  <td><span className="badge brown">{r.relation_label || REL_LABEL[r.relation_type] || r.relation_type}</span></td>
                  <td><Link to={`/persons/${r.person_b_id}`} target="_blank" rel="noreferrer"><strong>{name(r.person_b_id)}</strong></Link></td>
                  <td><button className="btn sm danger" onClick={() => remove(r)}>删除</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="建立家庭关系">
        <form onSubmit={submit} className="form-grid">
          <div className="field">
            <label>人物 A</label>
            <select value={form.person_a_id} onChange={set('person_a_id')} required>
              <option value="">请选择</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>关系类型</label>
            <select value={form.relation_type} onChange={changeType}>
              {REL_TYPES.map((t) => <option key={t} value={t}>{REL_LABEL[t]}</option>)}
            </select>
          </div>
          <div className="field">
            <label>人物 B</label>
            <select value={form.person_b_id} onChange={set('person_b_id')} required>
              <option value="">请选择</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>自动建立反向关系</label>
            <select value={form.symmetric} onChange={set('symmetric')}>
              <option value={1}>是（推荐）</option>
              <option value={0}>否</option>
            </select>
          </div>
          <div className="flex" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn primary">建立</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
