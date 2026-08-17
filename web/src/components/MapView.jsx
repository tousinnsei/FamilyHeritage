import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 地图供应商抽象层：默认 OpenStreetMap，可无缝切换高德/Google
const PROVIDER = {
  name: 'OpenStreetMap',
  attribution: '© OpenStreetMap contributors',
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
};

// 分类 → 颜色/图标
export const CATEGORY_ICON = {
  '祖籍': '🏠', '出生地': '👶', '居住地': '🏘️', '迁徙地': '🧭', '老宅': '🏯',
  '祠堂': '⛩️', '墓地': '🪦', '企业旧址': '🏭', '其他遗迹': '🏺'
};

function makeIcon(cat) {
  const emoji = CATEGORY_ICON[cat] || '📍';
  const html = `<div style="width:34px;height:34px;border-radius:50%;background:#fffdf7;border:2px solid #8a5a3b;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 6px rgba(0,0,0,.3)">${emoji}</div>`;
  return L.divIcon({ html, className: '', iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -18] });
}

export default function MapView({ markers = [], lines = [], height = 460, center = [30.57, 104.06], zoom = 5 }) {
  const ref = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current, { center, zoom, scrollWheelZoom: false });
    L.tileLayer(PROVIDER.url, { attribution: PROVIDER.attribution, maxZoom: 19 }).addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    // 清理旧图层
    map.eachLayer((l) => { if (l.options && l.options.pane === 'markerPane') map.removeLayer(l); });
    map.eachLayer((l) => { if (l instanceof L.Polyline) map.removeLayer(l); });

    const valid = markers.filter((m) => m.lat != null && m.lng != null);
    const group = [];
    valid.forEach((m) => {
      const marker = L.marker([m.lat, m.lng], { icon: makeIcon(m.category) }).addTo(map);
      marker.bindPopup(`<b>${m.name}</b>${m.subtitle ? `<br/><span style="color:#8b816e">${m.subtitle}</span>` : ''}`);
      group.push(marker);
    });
    if (group.length) {
      map.fitBounds(L.featureGroup(group).getBounds().pad(0.2));
    }
    lines.forEach((ln) => {
      const pts = (ln.points || []).filter((pt) => pt && pt[0] != null && pt[1] != null);
      if (pts.length > 1) {
        L.polyline(pts, { color: '#9c4a3a', weight: 3, dashArray: '6 8' }).addTo(map);
      }
    });
    return () => { if (group.length) map.removeLayer(L.featureGroup(group)); };
  }, [markers, lines]);

  return <div ref={ref} className="map-wrap" style={{ height }} />;
}
