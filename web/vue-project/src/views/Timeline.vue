<template>
  <div class="timeline-page">
    <div class="page-header mb-8">
      <h1 class="page-title">家族时光</h1>
      <p class="page-desc">跨越近百年的家族长河</p>
    </div>
    <div class="timeline-list">
      <div class="timeline-item" v-for="event in timelineEvents" :key="event.year">
        <div class="timeline-left">
          <span class="timeline-year">{{ event.year }}</span>
        </div>
        <div class="timeline-center">
          <div class="timeline-dot" :class="'dot-' + event.type"></div>
          <div class="timeline-line"></div>
        </div>
        <div class="timeline-right card p-5">
          <div class="flex items-center gap-2 mb-2">
            <span class="tag tag-accent">{{ typeLabels[event.type] }}</span>
            <span class="text-xs text-muted">{{ event.location }}</span>
          </div>
          <h3 class="timeline-title">{{ event.title }}</h3>
          <p class="timeline-desc">{{ event.description }}</p>
          <span class="text-xs text-muted" v-if="event.person">{{ event.person }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { timelineEvents } from '@/data/timeline'
const typeLabels = { birth: '出生', marriage: '结婚', achievement: '成就', move: '迁徙', death: '离世', milestone: '里程碑' }
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 4px; }
.page-desc { color: var(--color-text-secondary); }
.timeline-list { display: flex; flex-direction: column; }
.timeline-item { display: flex; gap: 24px; min-height: 120px; }
.timeline-left { width: 80px; flex-shrink: 0; text-align: right; padding-top: 4px; }
.timeline-year { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--color-text); }
.timeline-center { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
.timeline-dot { width: 14px; height: 14px; border-radius: 50%; border: 3px solid var(--color-surface); flex-shrink: 0; z-index: 1; }
.dot-birth { background-color: #4ade80; }
.dot-marriage { background-color: #f472b6; }
.dot-achievement { background-color: var(--color-accent); }
.dot-move { background-color: #60a5fa; }
.dot-death { background-color: #9CA3AF; }
.dot-milestone { background-color: var(--color-accent-dark); }
.timeline-line { width: 1px; flex: 1; background-color: var(--color-divider); }
.timeline-right { flex: 1; margin-bottom: 16px; }
.timeline-title { font-size: 1.0625rem; font-weight: 600; margin-bottom: 6px; }
.timeline-desc { font-size: 0.9375rem; color: var(--color-text-secondary); line-height: 1.6; }
</style>
