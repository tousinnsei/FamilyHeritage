<template>
  <div class="map-page">
    <div class="page-header mb-8">
      <h1 class="page-title">家族地图</h1>
      <p class="page-desc">记录家族的迁徙足迹</p>
    </div>
    <div class="map-grid">
      <div class="card p-6 map-visual">
        <h2 class="text-lg font-semibold mb-4">迁徙路线</h2>
        <div class="map-placeholder">
          <svg viewBox="0 0 600 400" class="map-svg">
            <path d="M200,120 Q300,80 420,150 Q450,180 440,220" stroke="#B79B62" stroke-width="2" fill="none" stroke-dasharray="6,4"/>
            <circle cx="200" cy="120" r="8" fill="#B79B62"/><text x="215" y="125" font-size="12" fill="#777168">山东</text>
            <circle cx="350" cy="100" r="8" fill="#B79B62"/><text x="365" y="105" font-size="12" fill="#777168">北京</text>
            <circle cx="420" cy="180" r="8" fill="#B79B62"/><text x="435" y="185" font-size="12" fill="#777168">上海</text>
            <circle cx="440" cy="220" r="8" fill="#B79B62"/><text x="455" y="225" font-size="12" fill="#777168">东京</text>
          </svg>
        </div>
      </div>
      <div class="flex flex-col gap-5">
        <div class="card p-5">
          <h2 class="text-lg font-semibold mb-4">驻留地</h2>
          <div class="flex flex-col gap-3">
            <div class="location-item" v-for="loc in locations" :key="loc.name">
              <div class="loc-dot"></div>
              <div>
                <span class="font-medium">{{ loc.name }}</span>
                <span class="text-sm text-secondary ml-2">{{ loc.period }}</span>
                <p class="text-sm text-muted mt-1">{{ loc.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const locations = [
  { name: '山东济南', period: '1938—1958', desc: '家族起源地' },
  { name: '北京', period: '1958—今', desc: '家族主要居住地' },
  { name: '上海', period: '2017—今', desc: '小雨工作地' },
  { name: '广州', period: '2000—今', desc: '二叔创业地' },
  { name: '东京', period: '2005—今', desc: '三叔任教地' },
]
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 4px; }
.page-desc { color: var(--color-text-secondary); }
.map-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px; }
.map-placeholder { background: var(--color-bg); border-radius: var(--radius-md); padding: 20px; min-height: 300px; display: flex; align-items: center; justify-content: center; }
.map-svg { width: 100%; max-width: 500px; }
.location-item { display: flex; gap: 12px; align-items: flex-start; padding: 8px 0; border-bottom: 1px solid var(--color-divider); }
.location-item:last-child { border-bottom: none; }
.loc-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--color-accent); margin-top: 6px; flex-shrink: 0; }
</style>
