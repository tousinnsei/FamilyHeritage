import { useEffect, useState } from 'react';
import { api, fmtDate } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import MapView from '../components/MapView';

export default function Cemeteries() {
  const [items, setItems] = useState(null);
  const [branch, setBranch] = useState('');

  useEffect(() => {
    api.get('/api/cemeteries').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  const markers = items
    .filter((c) => c.lat != null && c.lng != null)
    .map((c) => ({ id: c.id, name: c.name, category: '墓地', subtitle: c.area || c.plot || '', lat: c.lat, lng: c.lng }));

  const filtered = branch ? items.filter((c) => c.branch_id === Number(branch)) : items;

  return (
    <div className="container page">
      <PageHead en="CEMETERIES" title="祖坟墓地" sub="入土为安，魂归故里" />

      {items.length === 0 ? <Empty icon="🪦" text="暂无墓地数据" /> : (
        <>
          <MapView markers={markers} height={400} />
          <div className="flex flex-wrap mt-16 mb-16">
            <select value={branch} onChange={(e) => setBranch(e.target.value)} style={{ minWidth: 180 }}>
              <option value="">全部墓地</option>
              {[...new Set(items.map((c) => c.branch_id)).filter(Boolean)].map((bid) => (
                <option key={bid} value={bid}>房支 #{bid}</option>
              ))}
            </select>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))' }}>
            {filtered.map((c) => (
              <div key={c.id} className="card">
                <div className="flex-between">
                  <h3 style={{ margin: 0 }}>🪦 {c.name}</h3>
                </div>
                <div className="text-muted" style={{ fontSize: '0.88rem', marginTop: 8 }}>
                  {c.area && <div>区域：{c.area}</div>}
                  {c.plot && <div>墓穴：{c.plot}</div>}
                  {c.address && <div>地址：{c.address}</div>}
                  {c.buried_date && <div>安葬：{fmtDate(c.buried_date)}</div>}
                  {c.person_name && <div>安葬者：{c.person_name}</div>}
                </div>
                {c.route_note && <p style={{ fontSize: '0.9rem', margin: '10px 0 0' }}>{c.route_note}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
