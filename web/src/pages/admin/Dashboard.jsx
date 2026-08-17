import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../store';
import { Loading } from '../../components/Basic';

export default function Dashboard() {
  const { user } = useApp();
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState(null);

  useEffect(() => {
    api.get('/api/stats').then((r) => setStats(r.stats)).catch(() => setStats({}));
    api.get('/api/admin/dashboard').then((r) => setPending({ pending_count: r.overview ? r.overview.submissions_pending : 0 })).catch(() => {});
  }, []);

  if (!stats) return <Loading />;

  const cards = [
    ['persons', '人物', '/admin/persons'], ['generations', '世代', '/admin/generations'],
    ['branches', '房支', '/admin/branches'], ['events', '事件', '/admin/events'],
    ['cemeteries', '墓地', '/admin/cemeteries'], ['photos', '照片', '/admin/photos'],
    ['memorials', '纪念', ''], ['documents', '文献', ''], ['stories', '故事', ''],
    ['users', '用户', '/admin/users'], ['submissions', '待审核', '/admin/submissions'], ['revisions', '修订', '/admin/revisions']
  ];

  return (
    <div>
      <div className="crumbs">后台 / 数据总览</div>
      <h1 style={{ marginTop: 0 }}>数据总览</h1>
      <p className="text-muted">欢迎回来，{user.display_name || user.username}。这是家族的数字化数据概览。</p>

      {pending && pending.pending_count > 0 && (
        <div className="card" style={{ background: '#f3e9cf', borderColor: 'var(--gold)' }}>
          <div className="flex-between">
            <span>📮 有 <strong>{pending.pending_count}</strong> 条内容待审核</span>
            <Link to="/admin/submissions" className="btn sm primary">去审核</Link>
          </div>
        </div>
      )}

      <div className="stat-cards mt-16">
        {cards.map(([key, label, to]) => {
          const val = stats[key] ?? 0;
          const inner = (
            <div className="stat-card">
              <div className="n">{val}</div>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>{label}</div>
            </div>
          );
          return to ? <Link key={key} to={to} style={{ color: 'inherit' }}>{inner}</Link> : inner;
        })}
      </div>

      <div className="card mt-16">
        <h3 style={{ marginTop: 0 }}>快速操作</h3>
        <div className="flex flex-wrap">
          <Link to="/admin/persons" className="btn primary sm">录入新人物</Link>
          <Link to="/admin/relations" className="btn sm">维护家庭关系</Link>
          <Link to="/admin/generations" className="btn sm">管理字辈</Link>
          <Link to="/admin/import" className="btn sm">批量导入数据</Link>
          <Link to="/" className="btn sm ghost">查看前台</Link>
        </div>
      </div>
    </div>
  );
}
