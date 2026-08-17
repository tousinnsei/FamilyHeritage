import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [distribution, setDistribution] = useState(null);

  useEffect(() => {
    api.get('/api/stats').then((r) => setStats(r.stats)).catch(() => setStats({}));
    api.get('/api/stats/distribution').then((r) => setDistribution(r)).catch(() => {});
  }, []);

  if (!stats) return <Loading />;

  const cards = [
    ['persons', '人物总数', '👥'], ['persons_deceased', '已故人物', '🪦'], ['persons_alive', '在世人物', '🌱'],
    ['generations', '世代', '📜'], ['branches', '房支', '🏘️'], ['events', '历史事件', '📅'],
    ['photos', '照片', '📷'], ['documents', '文献', '📚'], ['stories', '故事', '📖'],
    ['oral_histories', '口述历史', '🎙️'], ['locations', '地点', '📍'], ['memorials', '纪念', '🕯️']
  ];

  const bars = (key) => {
    const d = distribution?.[key] || [];
    if (!d.length) return null;
    const max = Math.max(...d.map((x) => x.count));
    return d.map((x, i) => (
      <div key={i} className="bar-row">
        <span>{x.label}</span>
        <div className="bar-bg"><div className="bar" style={{ width: `${(x.count / max) * 100}%` }} /></div>
        <span className="num">{x.count}</span>
      </div>
    ));
  };

  return (
    <div className="container page">
      <PageHead en="FAMILY DATA" title="家族数据统计" sub="用数据记录家族的规模与发展" />

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))' }}>
        {cards.map(([key, label, icon]) => (
          <div key={key} className="card text-center" style={{ padding: '18px 8px' }}>
            <div style={{ fontSize: '1.5rem' }}>{icon}</div>
            <div className="stat-num">{stats[key] ?? 0}</div>
            <div className="text-muted" style={{ fontSize: '0.85rem' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="section-title"><h2>世代分布</h2><div className="line" /></div>
      <div className="card">{bars('by_generation') || <Empty icon="📊" text="暂无世代分布数据" />}</div>

      <div className="section-title"><h2>房支人数分布</h2><div className="line" /></div>
      <div className="card">{bars('by_branch') || <Empty icon="📊" text="暂无房支分布数据" />}</div>

      <div className="section-title"><h2>事件类型分布</h2><div className="line" /></div>
      <div className="card">{bars('by_event_type') || <Empty icon="📊" text="暂无事件类型分布数据" />}</div>

      <div className="text-center mt-24">
        <Link to="/persons" className="btn primary">浏览全部人物</Link>
        <span style={{ width: 10 }} />
        <Link to="/timeline" className="btn">查看家族历史</Link>
      </div>
    </div>
  );
}
