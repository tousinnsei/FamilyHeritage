import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import MapView from '../components/MapView';

export default function Maps() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/api/locations').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  const markers = items
    .filter((l) => l.lat != null && l.lng != null)
    .map((l) => ({
      id: l.id, name: l.name, category: l.category,
      subtitle: [l.description, l.address].filter(Boolean).join(' · '),
      lat: l.lat, lng: l.lng
    }));

  return (
    <div className="container page">
      <PageHead en="FAMILY MAP" title="家族地图" sub="祖籍、出生地、迁徙地、老宅与祠堂" />

      {markers.length === 0 ? <Empty icon="🗺️" text="暂无地点数据" /> : (
        <>
          <MapView markers={markers} height={480} />
          <div className="mt-16 grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))' }}>
            {items.map((l) => (
              <div key={l.id} className="card">
                <div className="flex-between">
                  <h3 style={{ margin: 0 }}>{l.name}</h3>
                  <span className="badge brown">{l.category}</span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.88rem', marginTop: 6 }}>
                  {l.address && <div>📍 {l.address}</div>}
                  {l.lat != null && <div style={{ fontSize: '0.8rem' }}>{l.lat.toFixed(4)}, {l.lng.toFixed(4)}</div>}
                </div>
                {l.description && <p style={{ fontSize: '0.92rem', margin: '8px 0 0' }}>{l.description}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
