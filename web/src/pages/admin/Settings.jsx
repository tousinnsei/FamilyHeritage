import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useApp } from '../../store';
import { useToast } from '../../components/Toast';
import { Loading } from '../../components/Basic';

export default function AdminSettings() {
  const { refreshConfig } = useApp();
  const toast = useToast();
  const [config, setConfig] = useState(null);
  const [family, setFamily] = useState({});
  const [settings, setSettings] = useState({});
  const [invite, setInvite] = useState('');
  const [invites, setInvites] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/api/config').then((c) => {
      setConfig(c);
      setFamily(c.family || {});
      setSettings(c.settings || {});
    }).catch(() => {});
    api.get('/api/invites').then((r) => setInvites(r.items || [])).catch(() => {});
  }, []);

  const fset = (k) => (e) => setFamily({ ...family, [k]: e.target.value });
  const sset = (k) => (e) => setSettings({ ...settings, [k]: e.target.value });

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/api/config', {
        name: family.name, surname: family.surname, slogan: family.slogan,
        intro: family.intro, founder_name: family.founder_name, founder_year: family.founder_year,
        siteName: settings.site_name || ''
      });
      await api.put('/api/admin/settings', {
        registration_open: settings.registration_open ?? 1,
        require_review: settings.require_review ?? 0
      });
      await refreshConfig();
      toast.ok('设置已保存');
    } catch (err) { toast.err(err.message); }
    finally { setSaving(false); }
  };

  const genInvite = async () => {
    try {
      const r = await api.post('/api/invites/generate', { count: 1 });
      setInvite(r.code);
      api.get('/api/invites').then((r2) => setInvites(r2.items || [])).catch(() => {});
    } catch (err) { toast.err(err.message); }
  };

  if (!config) return <Loading />;

  return (
    <div>
      <div className="crumbs">后台 / 系统设置</div>
      <h1 style={{ marginTop: 0 }}>系统设置</h1>

      <div className="card mb-16">
        <h3 style={{ marginTop: 0 }}>家族信息</h3>
        <div className="form-grid">
          <div className="field"><label>家族名称</label><input value={family.name || ''} onChange={fset('name')} /></div>
          <div className="field"><label>姓氏</label><input value={family.surname || ''} onChange={fset('surname')} /></div>
          <div className="field"><label>始祖姓名</label><input value={family.founder_name || ''} onChange={fset('founder_name')} /></div>
          <div className="field"><label>始迁年代</label><input value={family.founder_year || ''} onChange={fset('founder_year')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>宣传标语</label><input value={family.slogan || ''} onChange={fset('slogan')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>家族简介</label><textarea rows={5} value={family.intro || ''} onChange={fset('intro')} /></div>
        </div>
      </div>

      <div className="card mb-16">
        <h3 style={{ marginTop: 0 }}>平台设置</h3>
        <div className="form-grid">
          <div className="field"><label>平台名称</label><input value={settings.site_name || ''} onChange={sset('site_name')} /></div>
          <div className="field">
            <label>注册方式</label>
            <select value={settings.registration_open ? 'open' : 'closed'} onChange={(e) => setSettings({ ...settings, registration_open: e.target.value === 'open' ? 1 : 0 })}>
              <option value="open">开放注册</option>
              <option value="closed">仅邀请码注册</option>
            </select>
          </div>
          <div className="field">
            <label>内容审核</label>
            <select value={settings.require_review ? 'yes' : 'no'} onChange={(e) => setSettings({ ...settings, require_review: e.target.value === 'yes' ? 1 : 0 })}>
              <option value="yes">成员投稿需审核</option>
              <option value="no">直接发布</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card mb-16">
        <h3 style={{ marginTop: 0 }}>邀请码</h3>
        <p className="text-muted" style={{ fontSize: '0.88rem' }}>在"仅邀请码注册"模式下，需要邀请码才能注册成员账号</p>
        <div className="flex">
          <button className="btn sm" onClick={genInvite}>生成邀请码</button>
          {invite && <code style={{ background: '#fbf7ec', padding: '6px 12px', borderRadius: 6, fontSize: '1rem' }}>{invite}</code>}
        </div>
        {invites.length > 0 && (
          <div className="tbl-wrap mt-16" style={{ maxHeight: 260, overflow: 'auto' }}>
            <table className="tbl">
              <thead><tr><th>邀请码</th><th>状态</th><th>生成时间</th></tr></thead>
              <tbody>
                {invites.map((v) => (
                  <tr key={v.id}>
                    <td><code>{v.code}</code></td>
                    <td>{v.status === 'unused' ? <span className="badge green">未使用</span> : v.status === 'used' ? <span className="badge gray">已使用</span> : <span className="badge red">已作废</span>}</td>
                    <td className="text-muted">{v.created_at ? v.created_at.slice(0, 16) : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <button className="btn primary" onClick={save} disabled={saving}>{saving ? '保存中…' : '保存全部设置'}</button>
    </div>
  );
}
