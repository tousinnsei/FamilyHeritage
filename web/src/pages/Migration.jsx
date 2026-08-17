import { useEffect, useState } from 'react';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';
import MapView from '../components/MapView';

export default function Migration() {
  const [items, setItems] = useState(null);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    api.get('/api/migrations').then((r) => setItems(r.items || [])).catch(() => setItems([]));
    api.get('/api/locations').then((r) => setLocations(r.items || [])).catch(() => setLocations([]));
  }, []);

  if (!items) return <Loading />;

  const locById = {};
  for (const l of locations) locById[l.id] = l;

  const markers = Object.values(locById)
    .filter((l) => l.lat != null && l.lng != null)
    .map((l) => ({ id: l.id, name: l.name, category: l.category, subtitle: l.description || l.address || '', lat: l.lat, lng: l.lng }));

  const lines = items
    .filter((m) => locById[m.from_location_id]?.lat != null && locById[m.from_location_id]?.lng != null
      && locById[m.to_location_id]?.lat != null && locById[m.to_location_id]?.lng != null)
    .map((m) => ({
      title: m.title,
      points: [[locById[m.from_location_id].lat, locById[m.from_location_id].lng], [locById[m.to_location_id].lat, locById[m.to_location_id].lng]]
    }));

  return (
    <div className="container page">
      <PageHead en="FAMILY MIGRATION" title="家族迁徙" sub="追根溯源，迁徙路线" />

      {items.length === 0 ? <Empty icon="🧭" text="暂无迁徙记录" /> : (
        <>
          {markers.length > 0 && <MapView markers={markers} lines={lines} height={460} />}
          <div className="section-title mt-16"><h2>迁徙记录</h2><div className="line" /></div>
          <div className="tl">
            {items
              .slice()
              .sort((a, b) => (a.migrate_year || 0) - (b.migrate_year || 0))
              .map((m) => (
                <div key={m.id} className="tl-item">
                  <div className="year">{m.migrate_year || '?'}</div>
                  <div className="tt">{m.title || `${m.from_place || '?'} → ${m.to_place || '?'}`}</div>
                  <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                    {m.from_name || m.from_place || '?'} → {m.to_name || m.to_place || '?'}
                  </div>
                  {m.reason && <div style={{ fontSize: '0.92rem', marginTop: 2 }}>原因：{m.reason}</div>}
                  {m.background && <div style={{ fontSize: '0.92rem' }}>{m.background}</div>}
                  {m.description && <div style={{ fontSize: '0.92rem' }}>{m.description}</div>}
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}
