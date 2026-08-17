import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, lifeRange } from '../../api';
import { useApp } from '../../store';
import { useToast } from '../../components/Toast';
import { Loading } from '../../components/Basic';
import Modal from '../../components/Modal';
import PersonSearch from '../../components/PersonSearch';

const EMPTY = {
  name: '', alias_name: '', courtesy_name: '', art_name: '', gender: '男',
  birth_date: '', birth_date_uncertain: 0, birth_place: '',
  death_date: '', death_date_uncertain: 0, death_place: '',
  is_alive: 1, is_deceased: 0, occupation: '', occupation_category: '', education: '',
  bio: '', bio_detail: '', career_history: '', main_achievements: '', contributions: '', evaluation: '',
  generation_id: '', generation_char: '', branch_id: '', sibling_order: '',
  phone: '', id_card: '', address: '', is_ancestor: 0, privacy: 0, note: '', source_name: ''
};

const REL_GROUPS = [
  ['parents', '父母'], ['spouses', '配偶'], ['children', '子女'], ['siblings', '兄弟姐妹']
];

export default function PersonEdit() {
  const { id } = useParams();
  const [qs] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useApp();
  const toast = useToast();
  const isNew = id === 'new' || !id;

  const [personId, setPersonId] = useState(isNew ? null : Number(id));
  const [person, setPerson] = useState(null);      // 详情（编辑模式）
  const [form, setForm] = useState({ ...EMPTY });
  const [gens, setGens] = useState([]);
  const [branches, setBranches] = useState([]);
  const [lifeEvents, setLifeEvents] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [relIds, setRelIds] = useState({});   // other_id -> relationship id
  const [saving, setSaving] = useState(false);
  const [relModal, setRelModal] = useState(null);   // { type }
  const [relPick, setRelPick] = useState(null);
  const [childMode, setChildMode] = useState('existing'); // existing | new

  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [upTitle, setUpTitle] = useState('');
  const [upDate, setUpDate] = useState('');
  const [upDesc, setUpDesc] = useState('');

  const load = useCallback(async (pid) => {
    const [p, g, b, rels] = await Promise.all([
      api.get(`/api/persons/${pid}`),
      api.get('/api/generations').catch(() => ({ items: [] })),
      api.get('/api/branches').catch(() => ({ items: [] })),
      api.get(`/api/persons/${pid}/relationships`).catch(() => [])
    ]);
    const rm = {};
    for (const r of rels) if (r.other_id != null && rm[r.other_id] == null) rm[r.other_id] = r.id;
    setRelIds(rm);
    setPerson(p);
    setGens(g.items || []);
    setBranches(b.items || []);
    setLifeEvents(p.life_events || []);
    setAchievements(p.achievements || []);
    setPhotos(p.photos || []);
    setForm({
      ...EMPTY,
      name: p.name || '', alias_name: p.alias_name || '', courtesy_name: p.courtesy_name || '',
      art_name: p.art_name || '', gender: p.gender || '男',
      birth_date: p.birth_date || '', birth_date_uncertain: p.birth_date_uncertain || 0, birth_place: p.birth_place || '',
      death_date: p.death_date || '', death_date_uncertain: p.death_date_uncertain || 0, death_place: p.death_place || '',
      is_alive: p.is_alive ? 1 : 0, is_deceased: p.is_deceased ? 1 : 0,
      occupation: p.occupation || '', occupation_category: p.occupation_category || '', education: p.education || '',
      bio: p.bio || '', bio_detail: p.bio_detail || '', career_history: p.career_history || '',
      main_achievements: p.main_achievements || '', contributions: p.contributions || '', evaluation: p.evaluation || '',
      generation_id: p.generation_id || '', generation_char: p.generation_char || '', branch_id: p.branch_id || '',
      sibling_order: p.sibling_order || '', phone: p.phone || '', id_card: p.id_card || '', address: p.address || '',
      is_ancestor: p.is_ancestor || 0, privacy: p.privacy ?? 0, note: p.note || '', source_name: p.source_name || ''
    });
  }, []);

  // 新增模式：预填父亲/母亲/配偶（从查询参数，例如 ?father_id=3）
  useEffect(() => {
    if (!isNew) return;
    const prefill = {};
    const fid = qs.get('father_id');
    const mid = qs.get('mother_id');
    const sid = qs.get('spouse_id');
    if (fid) prefill.father = { id: Number(fid), name: qs.get('father_name') || `#${fid}` };
    if (mid) prefill.mother = { id: Number(mid), name: qs.get('mother_name') || `#${mid}` };
    if (sid) prefill.spouse = { id: Number(sid), name: qs.get('spouse_name') || `#${sid}` };
    setForm((f) => ({ ...f, ...prefill }));
    api.get('/api/generations').then((r) => setGens(r.items || [])).catch(() => {});
    api.get('/api/branches').then((r) => setBranches(r.items || [])).catch(() => {});
  }, [isNew, qs]);

  useEffect(() => {
    if (!isNew && personId) { setPerson(null); load(personId); }
  }, [isNew, personId, load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setNum = (k) => (e) => setForm({ ...form, [k]: e.target.value === '' ? '' : Number(e.target.value) });
  const setCheck = (k) => (e) => setForm({ ...form, [k]: e.target.checked ? 1 : 0 });

  const setRel = (kind) => (sel) => {
    if (!sel) { setForm({ ...form, [kind]: null }); return; }
    setForm({ ...form, [kind]: sel });
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.err('请填写姓名'); return; }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(), alias_name: form.alias_name, courtesy_name: form.courtesy_name,
        art_name: form.art_name, gender: form.gender, birth_date: form.birth_date,
        birth_date_uncertain: form.birth_date_uncertain, birth_place: form.birth_place,
        death_date: form.death_date, death_date_uncertain: form.death_date_uncertain, death_place: form.death_place,
        is_alive: form.is_alive ? 1 : 0, is_deceased: form.is_deceased ? 1 : 0,
        occupation: form.occupation, occupation_category: form.occupation_category, education: form.education,
        bio: form.bio, bio_detail: form.bio_detail, career_history: form.career_history,
        main_achievements: form.main_achievements, contributions: form.contributions, evaluation: form.evaluation,
        generation_id: form.generation_id || null, generation_char: form.generation_char,
        branch_id: form.branch_id || null, sibling_order: form.sibling_order,
        phone: form.phone, id_card: form.id_card, address: form.address,
        is_ancestor: form.is_ancestor ? 1 : 0, privacy: form.privacy ?? 0, note: form.note,
        source_name: form.source_name || null
      };
      if (isNew) {
        // 自动建立父子/配偶关系
        if (form.father) payload.father_id = form.father.id;
        if (form.mother) payload.mother_id = form.mother.id;
        if (form.spouse) payload.spouse_id = form.spouse.id;
        const r = await api.post('/api/persons', payload);
        toast.ok('人物已创建');
        navigate(`/admin/persons/${r.id}/edit`);
      } else {
        await api.put(`/api/persons/${personId}`, payload);
        if (form.father || form.mother || form.spouse) {
          await api.put(`/api/persons/${personId}/family`, {
            father_id: form.father ? form.father.id : null,
            mother_id: form.mother ? form.mother.id : null,
            spouse_id: form.spouse ? form.spouse.id : null
          });
        }
        toast.ok('已保存修改');
        await load(personId);
      }
    } catch (err) {
      toast.err(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ---------------- 关系 ----------------
  const addRelation = async () => {
    if (!relPick) { toast.err('请选择人物'); return; }
    if (relPick.id === personId) { toast.err('不能与自己建立关系'); return; }
    const type = relModal.type;
    const label = { father: '父亲', mother: '母亲', spouse: '配偶', sibling: '兄弟姐妹' }[type] || type;
    const symmetric = type === 'spouse' || type === 'sibling';
    const a = type === 'father' || type === 'mother' ? relPick.id : personId;
    const b = type === 'father' || type === 'mother' ? personId : relPick.id;
    try {
      await api.post('/api/persons/relationships', { person_a_id: a, person_b_id: b, relation_type: type, relation_label: label, symmetric });
      toast.ok('关系已建立');
      setRelModal(null); setRelPick(null);
      await load(personId);
    } catch (err) { toast.err(err.message); }
  };

  const createChild = () => {
    const params = new URLSearchParams();
    if (form.gender === '女') { params.set('mother_id', personId); params.set('mother_name', person.name); }
    else { params.set('father_id', personId); params.set('father_name', person.name); }
    navigate(`/admin/persons/new?${params.toString()}`);
  };

  const removeRelation = async (r) => {
    const rid = relIds[r.other_id];
    if (!rid) { toast.err('未找到对应关系记录，无法解除'); return; }
    if (!window.confirm(`确定解除这条关系（${r.label}）？`)) return;
    try {
      await api.del(`/api/persons/relationships/${rid}`);
      toast.ok('关系已解除');
      await load(personId);
    } catch (err) { toast.err(err.message); }
  };

  // ---------------- 人生经历 ----------------
  const addLife = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (!fd.get('title')) { toast.err('请填写经历标题'); return; }
    try {
      await api.post('/api/life-events', {
        person_id: personId, year: fd.get('year') ? Number(fd.get('year')) : null,
        month: fd.get('month') ? Number(fd.get('month')) : null, day: fd.get('day') ? Number(fd.get('day')) : null,
        title: fd.get('title'), description: fd.get('description')
      });
      toast.ok('已添加人生事件');
      await load(personId);
    } catch (err) { toast.err(err.message); }
  };
  const removeLife = async (l) => {
    if (!window.confirm('确定删除这条人生经历？')) return;
    try { await api.del(`/api/life-events/${l.id}`); toast.ok('已删除'); await load(personId); }
    catch (err) { toast.err(err.message); }
  };

  // ---------------- 成就 ----------------
  const addAch = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (!fd.get('title')) { toast.err('请填写成就标题'); return; }
    try {
      await api.post('/api/achievements', {
        person_id: personId, category: fd.get('category') || '职业',
        title: fd.get('title'), year: fd.get('year'), description: fd.get('description')
      });
      toast.ok('已添加成就');
      await load(personId);
    } catch (err) { toast.err(err.message); }
  };
  const removeAch = async (a) => {
    if (!window.confirm('确定删除这条成就？')) return;
    try { await api.del(`/api/achievements/${a.id}`); toast.ok('已删除'); await load(personId); }
    catch (err) { toast.err(err.message); }
  };

  // ---------------- 照片 ----------------
  const uploadPhoto = async (e) => {
    e.preventDefault();
    const f = fileRef.current?.files?.[0];
    if (!f) { toast.err('请选择照片文件'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', f);
      fd.append('kind', 'image');
      const up = await api.upload('/api/upload', fd);
      await api.post('/api/photos', {
        file_path: up.path, title: upTitle || (person ? person.name : '') + '照片',
        date: upDate, description: upDesc, person_ids: [personId]
      });
      toast.ok('照片已上传');
      setUpTitle(''); setUpDate(''); setUpDesc('');
      fileRef.current.value = '';
      await load(personId);
    } catch (err) { toast.err(err.message); }
    finally { setUploading(false); }
  };

  const setAvatar = async (ph) => {
    try {
      await api.put(`/api/persons/${personId}`, { portrait: ph.file_path });
      toast.ok('已设置为头像');
      await load(personId);
    } catch (err) { toast.err(err.message); }
  };
  const unlinkPhoto = async (ph) => {
    if (!window.confirm('将该照片从该人物移除？')) return;
    try { await api.del(`/api/photos/${ph.photo_id}/persons/${personId}`); toast.ok('已移除'); await load(personId); }
    catch (err) { toast.err(err.message); }
  };

  if (isNew) {
    return (
      <PersonFormShell
        title="新增家族成员"
        subtitle="填写基本信息、家族关系与生平，保存后将真正写入家族档案数据库。"
        form={form} set={set} setNum={setNum} setCheck={setCheck} setRel={setRel}
        gens={gens} branches={branches} saving={saving} onSave={save}
        isNew personName={form.name} personId={personId}
      />
    );
  }
  if (!person) return <Loading />;

  const familyRels = [
    { type: 'parents', title: '父母', items: (person.parents || []).map((x) => ({ ...x, id: x.id, label: '父母' })) },
    { type: 'spouses', title: '配偶', items: (person.spouses || []).map((x) => ({ ...x, id: x.id, label: '配偶' })) },
    { type: 'children', title: '子女', items: (person.children || []).map((x) => ({ ...x, id: x.id, label: '子女' })) },
    { type: 'siblings', title: '兄弟姐妹', items: (person.siblings || []).map((x) => ({ ...x, id: x.id, label: '兄弟姐妹' })) }
  ];

  return (
    <div>
      <div className="crumbs">后台 / 人物管理 / 编辑 {person.name}</div>
      <div className="flex-between" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0 }}>编辑家族成员：{person.name}</h1>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>{lifeRange(person)} · {person.generation_no ? `第${person.generation_no}世` : ''}</span>
        </div>
        <div className="flex">
          <Link to={`/persons/${personId}`} className="btn sm ghost">查看前台</Link>
          <Link to="/admin/persons" className="btn sm">← 返回列表</Link>
        </div>
      </div>

      {/* ① 基本信息 */}
      <Section title="基本信息">
        <div className="form-grid">
          <div className="field"><label>姓名 *</label><input value={form.name} onChange={set('name')} required /></div>
          <div className="field"><label>曾用名</label><input value={form.alias_name} onChange={set('alias_name')} /></div>
          <div className="field"><label>字</label><input value={form.courtesy_name} onChange={set('courtesy_name')} /></div>
          <div className="field"><label>号</label><input value={form.art_name} onChange={set('art_name')} /></div>
          <div className="field"><label>性别 *</label><select value={form.gender} onChange={set('gender')}><option>男</option><option>女</option><option>未知</option></select></div>
          <div className="field"><label>出生日期</label><input type="date" value={form.birth_date} onChange={set('birth_date')} /></div>
          <div className="field"><label>出生日期不确定</label><select value={form.birth_date_uncertain} onChange={setNum('birth_date_uncertain')}><option value={0}>否</option><option value={1}>是</option></select></div>
          <div className="field"><label>出生地点</label><input value={form.birth_place} onChange={set('birth_place')} /></div>
          <div className="field"><label>是否已故</label><select value={form.is_deceased} onChange={(e) => { const v = Number(e.target.value); setForm({ ...form, is_deceased: v, is_alive: v ? 0 : 1 }); }}>
            <option value={0}>在世</option><option value={1}>已故</option>
          </select></div>
          <div className="field"><label>去世日期</label><input type="date" value={form.death_date} onChange={set('death_date')} /></div>
          <div className="field"><label>去世日期不确定</label><select value={form.death_date_uncertain} onChange={setNum('death_date_uncertain')}><option value={0}>否</option><option value={1}>是</option></select></div>
          <div className="field"><label>去世地点</label><input value={form.death_place} onChange={set('death_place')} /></div>
          <div className="field"><label>主要职业</label><input value={form.occupation} onChange={set('occupation')} /></div>
          <div className="field"><label>教育经历</label><input value={form.education} onChange={set('education')} /></div>
          <div className="field"><label>联系电话</label><input value={form.phone} onChange={set('phone')} /></div>
          <div className="field"><label>身份证号</label><input value={form.id_card} onChange={set('id_card')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>现住地址</label><input value={form.address} onChange={set('address')} /></div>
          <div className="field">
            <label>隐私级别</label>
            <select value={form.privacy} onChange={setNum('privacy')}>
              <option value={0}>公开</option><option value={1}>家族成员</option><option value={2}>管理员</option><option value={3}>私密</option>
            </select>
          </div>
          <div className="field"><label>身份属性</label><select value={form.is_ancestor} onChange={setNum('is_ancestor')}><option value={0}>普通成员</option><option value={1}>始祖/先祖</option></select></div>
          <div className="field"><label>资料来源</label><input value={form.source_name} onChange={set('source_name')} /></div>
        </div>
      </Section>

      {/* ② 家族信息 */}
      <Section title="家族信息">
        <div className="form-grid">
          <div className="field">
            <label>所属世代 / 字辈</label>
            <select value={form.generation_id} onChange={(e) => {
              const gid = e.target.value ? Number(e.target.value) : '';
              const g = gens.find((x) => x.id === gid);
              setForm({ ...form, generation_id: gid, generation_char: g ? g.char : '' });
            }}>
              <option value="">不指定</option>
              {gens.map((g) => <option key={g.id} value={g.id}>第{g.no}世 · {g.char}字辈</option>)}
            </select>
          </div>
          <div className="field"><label>字辈字</label><input value={form.generation_char} onChange={set('generation_char')} placeholder="自动从世代带出" /></div>
          <div className="field">
            <label>所属房支</label>
            <select value={form.branch_id} onChange={setNum('branch_id')}>
              <option value="">不指定</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="field"><label>兄弟排行</label><input type="number" value={form.sibling_order} onChange={setNum('sibling_order')} /></div>
          <div className="field">
            <label>父亲（搜索选择）</label>
            <PersonSearch value={form.father ? form.father.id : null} onSelect={setRel('father')} excludeIds={[personId]} placeholder="输入姓名搜索父亲…" />
          </div>
          <div className="field">
            <label>母亲（搜索选择）</label>
            <PersonSearch value={form.mother ? form.mother.id : null} onSelect={setRel('mother')} excludeIds={[personId]} placeholder="输入姓名搜索母亲…" />
          </div>
          <div className="field">
            <label>配偶（搜索选择）</label>
            <PersonSearch value={form.spouse ? form.spouse.id : null} onSelect={setRel('spouse')} excludeIds={[personId]} placeholder="输入姓名搜索配偶…" />
          </div>
        </div>
        <p className="text-muted" style={{ fontSize: '0.82rem', marginTop: 10 }}>
          提示：通过搜索框关联人物，无需填写编号。保存后自动建立双向关系。
        </p>
      </Section>

      {/* ③ 家庭关系 */}
      <Section title="家庭关系">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 14 }}>
          {familyRels.map((g) => (
            <div key={g.type} className="card" style={{ boxShadow: 'none' }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>{g.title} <span className="text-muted">({g.items.length})</span></div>
              {g.items.length === 0 ? <div className="text-muted" style={{ fontSize: '0.85rem' }}>暂无</div> : g.items.map((x) => (
                <div key={x.id} className="flex-between" style={{ padding: '4px 0', borderBottom: '1px dashed var(--line)' }}>
                  <Link to={`/persons/${x.id}`} target="_blank" rel="noreferrer"><strong>{x.name}</strong></Link>
                  <button className="btn sm danger" onClick={() => removeRelation({ other_id: x.id, label: g.title })}>解除</button>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap mt-16">
          {[['father', '添加父亲'], ['mother', '添加母亲'], ['spouse', '添加配偶'], ['sibling', '添加兄弟姐妹']].map(([t, label]) => (
            <button key={t} className="btn sm" onClick={() => { setRelPick(null); setRelModal({ type: t }); }}>{label}</button>
          ))}
          <button className="btn sm primary" onClick={() => setChildMode('existing') + setRelModal({ type: 'child' })}>添加子女</button>
        </div>
      </Section>

      {/* ④ 人物生平 */}
      <Section title="人物生平">
        <div className="form-grid">
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>人物简介</label><textarea value={form.bio} onChange={set('bio')} rows={3} placeholder="一句话介绍人物" /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>生平履历（较长文本）</label><textarea value={form.bio_detail} onChange={set('bio_detail')} rows={8} placeholder={'1932年出生于四川宜宾。\n\n1948年进入县立中学学习。\n\n1952年参加工作。\n\n1960年迁居成都。'} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>职业经历</label><textarea value={form.career_history} onChange={set('career_history')} rows={4} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>主要成就</label><textarea value={form.main_achievements} onChange={set('main_achievements')} rows={4} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>人物贡献</label><textarea value={form.contributions} onChange={set('contributions')} rows={4} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>人物评价</label><textarea value={form.evaluation} onChange={set('evaluation')} rows={4} /></div>
        </div>
      </Section>

      {/* ⑤ 人生经历（时间轴） */}
      <Section title="人生经历（时间轴）">
        <form className="card mb-16" style={{ boxShadow: 'none' }} onSubmit={addLife}>
          <div className="form-grid">
            <div className="field"><label>年份</label><input type="number" name="year" placeholder="1952" /></div>
            <div className="field"><label>月份</label><input type="number" name="month" min="1" max="12" /></div>
            <div className="field"><label>日期</label><input type="number" name="day" min="1" max="31" /></div>
            <div className="field"><label>标题 *</label><input name="title" placeholder="参加工作 / 迁居成都 / 退休" required /></div>
            <div className="field"><label>地点</label><input name="place" placeholder="宜宾 / 成都" /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>详细描述</label><textarea name="description" rows={2} /></div>
            <div><button className="btn primary" type="submit">+ 添加人生事件</button></div>
          </div>
        </form>
        {lifeEvents.length === 0 ? <div className="text-muted" style={{ padding: 12 }}>暂无人生经历，可在上方逐条添加。</div> : (
          <div className="tl">
            {lifeEvents.map((l) => (
              <div key={l.id} className="tl-item">
                <div className="year">{l.year || '—'}</div>
                <div className="tt">{l.title}</div>
                {l.description && <div style={{ fontSize: '0.92rem', marginTop: 2 }}>{l.description}</div>}
                <button className="btn sm danger" style={{ marginTop: 4, fontSize: '0.7rem', padding: '2px 8px' }} onClick={() => removeLife(l)}>删除</button>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* ⑥ 成就 */}
      <Section title="成就贡献">
        <form className="card mb-16" style={{ boxShadow: 'none' }} onSubmit={addAch}>
          <div className="form-grid">
            <div className="field"><label>年份</label><input type="text" name="year" placeholder="1978" /></div>
            <div className="field"><label>分类</label><select name="category"><option value="职业">职业</option><option value="教育">教育</option><option value="荣誉">荣誉</option><option value="社会贡献">社会贡献</option><option value="家族贡献">家族贡献</option></select></div>
            <div className="field"><label>标题 *</label><input name="title" required /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>描述</label><textarea name="description" rows={2} /></div>
            <div><button className="btn primary" type="submit">+ 添加成就</button></div>
          </div>
        </form>
        {achievements.length === 0 ? <div className="text-muted" style={{ padding: 12 }}>暂无成就记录。</div> : (
          <div className="tbl-wrap"><table className="tbl"><tbody>
            {achievements.map((a) => (
              <tr key={a.id}><td style={{ fontFamily: 'var(--serif)', fontWeight: 700 }}>{a.year || '—'}</td><td>{a.category} · {a.title}</td><td className="text-muted">{a.description}</td><td style={{ width: 60 }}><button className="btn sm danger" onClick={() => removeAch(a)}>删除</button></td></tr>
            ))}
          </tbody></table></div>
        )}
      </Section>

      {/* ⑦ 人物照片 */}
      <Section title="人物照片">
        <div className="card mb-16" style={{ boxShadow: 'none' }}>
          <h4 style={{ marginTop: 0 }}>上传新照片</h4>
          <form onSubmit={uploadPhoto} className="form-grid">
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>选择照片文件 *</label>
              <input type="file" accept="image/*" ref={fileRef} />
            </div>
            <div className="field"><label>照片说明</label><input value={upTitle} onChange={(e) => setUpTitle(e.target.value)} placeholder="如：张三青年时期 / 全家合影" /></div>
            <div className="field"><label>拍摄时间</label><input type="date" value={upDate} onChange={(e) => setUpDate(e.target.value)} /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>详细说明</label><input value={upDesc} onChange={(e) => setUpDesc(e.target.value)} /></div>
            <div><button className="btn primary" disabled={uploading}>{uploading ? '上传中…' : '上传'}</button></div>
          </form>
        </div>
        {photos.length === 0 ? <div className="text-muted" style={{ padding: 12 }}>暂无照片。</div> : (
          <div className="photo-grid">
            {photos.map((ph) => (
              <div key={ph.photo_id} className="photo-card" style={{ aspectRatio: 'auto', height: 170, background: '#f7f1e4' }}>
                <img src={ph.file_path} alt={ph.title || '照片'} style={{ height: 110 }} />
                <div className="cap">
                  <div style={{ fontSize: '0.78rem' }}>{ph.title || '照片'}{ph.date ? ` · ${String(ph.date).slice(0, 10)}` : ''}</div>
                  <div className="flex" style={{ gap: 4, marginTop: 2 }}>
                    {person.portrait === ph.file_path
                      ? <span className="badge gold">当前头像</span>
                      : <button style={{ fontSize: '0.68rem', padding: '1px 6px' }} className="btn sm" onClick={() => setAvatar(ph)}>设为头像</button>}
                    <button style={{ fontSize: '0.68rem', padding: '1px 6px' }} className="btn sm" onClick={() => unlinkPhoto(ph)}>移除</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* 关系选择弹窗 */}
      <Modal open={!!relModal} onClose={() => setRelModal(null)} title={relModal?.type === 'child' ? '添加子女' : ({ father: '添加父亲', mother: '添加母亲', spouse: '添加配偶', sibling: '添加兄弟姐妹' }[relModal?.type] || '添加关系')}>
        {relModal?.type === 'child' ? (
          <div>
            <div className="flex mb-16" style={{ gap: 12 }}>
              <button className={`btn sm ${childMode === 'existing' ? 'primary' : 'ghost'}`} onClick={() => setChildMode('existing')}>关联现有人物</button>
              <button className={`btn sm ${childMode === 'new' ? 'primary' : 'ghost'}`} onClick={createChild}>+ 新建子女（自动带出父母）</button>
            </div>
            {childMode === 'existing' && (
              <>
                <div className="field">
                  <label>搜索子女</label>
                  <PersonSearch value={relPick ? relPick.id : null} onSelect={setRelPick} excludeIds={[personId]} placeholder="输入姓名搜索子女…" />
                </div>
                <div className="flex" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
                  <button type="button" className="btn ghost" onClick={() => setRelModal(null)}>取消</button>
                  <button className="btn primary" onClick={async () => {
                    if (!relPick) { toast.err('请选择子女'); return; }
                    if (relPick.id === personId) { toast.err('不能与自己建立关系'); return; }
                    try {
                      await api.post('/api/persons/relationships', { person_a_id: relPick.id, person_b_id: personId, relation_type: 'child', relation_label: '子女', symmetric: true });
                      toast.ok('已添加子女');
                      setRelModal(null); setRelPick(null);
                      await load(personId);
                    } catch (err) { toast.err(err.message); }
                  }}>确认添加</button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div>
            <div className="field">
              <label>搜索并选择人物</label>
              <PersonSearch value={relPick ? relPick.id : null} onSelect={setRelPick} excludeIds={[personId]} placeholder="输入姓名搜索…" />
            </div>
            <div className="flex" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="button" className="btn ghost" onClick={() => setRelModal(null)}>取消</button>
              <button className="btn primary" onClick={addRelation}>确认建立关系</button>
            </div>
          </div>
        )}
      </Modal>

      <div className="flex" style={{ justifyContent: 'flex-end', marginTop: 20 }}>
        <Link to="/admin/persons" className="btn ghost">取消</Link>
        <button className="btn primary" onClick={save} disabled={saving}>{saving ? '保存中…' : '保存'}</button>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="card mb-16">
      <h3 style={{ marginTop: 0, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>{title}</h3>
      {children}
    </div>
  );
}

function PersonFormShell({ title, subtitle, form, set, setNum, setCheck, setRel, gens, branches, saving, onSave }) {
  const toast = useToast();
  return (
    <div>
      <div className="crumbs">后台 / 人物管理 / {title}</div>
      <div className="flex-between" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0 }}>{title}</h1>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>{subtitle}</span>
        </div>
        <Link to="/admin/persons" className="btn sm">← 返回列表</Link>
      </div>

      <Section title="基本信息">
        <div className="form-grid">
          <div className="field"><label>姓名 *</label><input value={form.name} onChange={set('name')} required /></div>
          <div className="field"><label>曾用名</label><input value={form.alias_name} onChange={set('alias_name')} /></div>
          <div className="field"><label>字</label><input value={form.courtesy_name} onChange={set('courtesy_name')} /></div>
          <div className="field"><label>号</label><input value={form.art_name} onChange={set('art_name')} /></div>
          <div className="field"><label>性别 *</label><select value={form.gender} onChange={set('gender')}><option>男</option><option>女</option><option>未知</option></select></div>
          <div className="field"><label>出生日期</label><input type="date" value={form.birth_date} onChange={set('birth_date')} /></div>
          <div className="field"><label>出生地点</label><input value={form.birth_place} onChange={set('birth_place')} /></div>
          <div className="field"><label>是否已故</label><select value={form.is_deceased} onChange={(e) => { const v = Number(e.target.value); set({ ...form, is_deceased: v, is_alive: v ? 0 : 1 }); }}>
            <option value={0}>在世</option><option value={1}>已故</option>
          </select></div>
          <div className="field"><label>去世日期</label><input type="date" value={form.death_date} onChange={set('death_date')} /></div>
          <div className="field"><label>去世地点</label><input value={form.death_place} onChange={set('death_place')} /></div>
          <div className="field"><label>主要职业</label><input value={form.occupation} onChange={set('occupation')} /></div>
        </div>
      </Section>

      <Section title="家族信息">
        <div className="form-grid">
          <div className="field">
            <label>所属世代 / 字辈</label>
            <select value={form.generation_id} onChange={(e) => {
              const gid = e.target.value ? Number(e.target.value) : '';
              const g = gens.find((x) => x.id === gid);
              set({ ...form, generation_id: gid, generation_char: g ? g.char : '' });
            }}>
              <option value="">不指定</option>
              {gens.map((g) => <option key={g.id} value={g.id}>第{g.no}世 · {g.char}字辈</option>)}
            </select>
          </div>
          <div className="field">
            <label>所属房支</label>
            <select value={form.branch_id} onChange={setNum('branch_id')}>
              <option value="">不指定</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="field"><label>父亲（搜索选择）</label><PersonSearch value={form.father ? form.father.id : null} onSelect={setRel('father')} placeholder="输入姓名搜索父亲…" /></div>
          <div className="field"><label>母亲（搜索选择）</label><PersonSearch value={form.mother ? form.mother.id : null} onSelect={setRel('mother')} placeholder="输入姓名搜索母亲…" /></div>
          <div className="field"><label>配偶（搜索选择）</label><PersonSearch value={form.spouse ? form.spouse.id : null} onSelect={setRel('spouse')} placeholder="输入姓名搜索配偶…" /></div>
        </div>
      </Section>

      <Section title="人物生平">
        <div className="form-grid">
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>人物简介</label><textarea value={form.bio} onChange={set('bio')} rows={3} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>生平履历（较长文本）</label><textarea value={form.bio_detail} onChange={set('bio_detail')} rows={8} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>职业经历</label><textarea value={form.career_history} onChange={set('career_history')} rows={4} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>主要成就</label><textarea value={form.main_achievements} onChange={set('main_achievements')} rows={4} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>人物贡献</label><textarea value={form.contributions} onChange={set('contributions')} rows={4} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>人物评价</label><textarea value={form.evaluation} onChange={set('evaluation')} rows={4} /></div>
        </div>
      </Section>

      <div className="flex" style={{ justifyContent: 'flex-end', marginTop: 20 }}>
        <Link to="/admin/persons" className="btn ghost">取消</Link>
        <button className="btn primary" onClick={onSave} disabled={saving}>{saving ? '保存中…' : '保存'}</button>
      </div>
    </div>
  );
}
