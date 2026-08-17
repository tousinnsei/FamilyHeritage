import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 地图选点：点击地图获取经纬度，无需手动填写 lat/lng。
// value: { lat, lng } | null
export default function MapPicker({ value, onChange, height = 300 }) {
  const ref = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current, {
      center: value && value.lat != null ? [value.lat, value.lng] : [30.57, 104.06],
      zoom: value && value.lat != null ? 14 : 5,
      scrollWheelZoom: false
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors', maxZoom: 19
    }).addTo(map);

    const icon = L.divIcon({
      html: '<div style="width:30px;height:30px;border-radius:50%;background:#8a5a3b;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4)"></div>',
      className: '', iconSize: [30, 30], iconAnchor: [15, 15]
    });

    if (value && value.lat != null) {
      markerRef.current = L.marker([value.lat, value.lng], { icon }).addTo(map);
    }

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      if (markerRef.current) map.removeLayer(markerRef.current);
      markerRef.current = L.marker([lat, lng], { icon }).addTo(map);
      onChange(lat, lng);
    });
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; markerRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 外部值变化时同步标记（编辑已有坐标）
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const icon = L.divIcon({
      html: '<div style="width:30px;height:30px;border-radius:50%;background:#8a5a3b;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4)"></div>',
      className: '', iconSize: [30, 30], iconAnchor: [15, 15]
    });
    if (value && value.lat != null) {
      if (!markerRef.current) {
        markerRef.current = L.marker([value.lat, value.lng], { icon }).addTo(map);
      } else {
        markerRef.current.setLatLng([value.lat, value.lng]);
      }
    }
  }, [value]);

  return (
    <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--line)' }}>
      <div ref={ref} style={{ height }} />
    </div>
  );
}
