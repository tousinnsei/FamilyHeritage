import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../store';
import { api } from '../api';
import { Loading, Empty, PageHead } from '../components/Basic';

const ROLE_LABEL = { guest: '游客', family_member: '家族成员', editor: '编辑', family_admin: '家族管理员', super_admin: '超级管理员' };

export default function Me() {
  const { user } = useApp();
  const [profile, setProfile] = useState(null);
  const [contributions, setContributions] = useState(null);

  useEffect(() => {
    if (!user) return;
    api.get('/api/me').then((r) => setProfile(r.user)).catch(() => {});
    api.get('/api/me/contributions').then((r) => setContributions(r.items || [])).catch(() => setContributions([]));
  }, [user]);

  if (!user) return (
    <div className="container page">
      <div className="card text-center" style={{ maxWidth: 400, margin: '40px auto' }}>
        <h2>请先登录</h2>
        <p className="text-muted">登录后查看个人资料与贡献记录</p>
        <Link to="/login" className="btn primary">去登录</Link>
      </div>
    </div>
  );

  return (
    <div className="container page">
      <PageHead en="MY ACCOUNT" title="个人中心" />

      <div className="card" style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: '1.8rem', color: 'var(--primary-deep)' }}>
          {(user.display_name || user.username)[0]}
        </div>
        <div className="grow">
          <h2 style={{ margin: 0 }}>{user.display_name || user.username}</h2>
          <div className="text-muted" style={{ fontSize: '0.9rem' }}>
            用户名：{user.username} · 角色：{ROLE_LABEL[user.role_code] || user.role_code}
          </div>
          {profile?.is_family_member && <span className="badge green">已认证家族成员</span>}
          {profile?.is_contributor && <span className="badge gold">贡献者</span>}
        </div>
      </div>

      {profile && (
        <div className="card mt-16">
          <h3 style={{ marginTop: 0 }}>联系信息</h3>
          <div className="form-grid">
            <div className="field"><label>邮箱</label><input readOnly value={profile.email || ''} /></div>
            <div className="field"><label>电话</label><input readOnly value={profile.phone || ''} /></div>
          </div>
          <div className="text-muted" style={{ fontSize: '0.85rem' }}>如需修改，请联系家族管理员</div>
        </div>
      )}

      <div className="card mt-16">
        <h3 style={{ marginTop: 0 }}>我的贡献记录</h3>
        {!contributions ? <Loading /> : contributions.length === 0 ? <Empty icon="✍️" text="暂无贡献记录" /> : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>内容</th><th>类型</th><th>操作</th><th>时间</th></tr></thead>
              <tbody>
                {contributions.map((c) => (
                  <tr key={c.id}>
                    <td>{c.detail || '—'}</td>
                    <td>{c.entity_type || '—'}</td>
                    <td>
                      {c.action === '添加' ? <span className="badge green">添加</span>
                        : c.action === '修改' ? <span className="badge gold">修改</span>
                        : c.action === '删除' ? <span className="badge red">删除</span>
                        : <span className="badge gray">{c.action || '—'}</span>}
                    </td>
                    <td className="text-muted">{c.created_at ? c.created_at.slice(0, 10) : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
