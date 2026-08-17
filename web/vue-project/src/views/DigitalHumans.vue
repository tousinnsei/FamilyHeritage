<template>
  <div class="dh-page">
    <div class="page-header mb-8">
      <h1 class="page-title">数字人中心</h1>
      <p class="page-desc">让一个人的声音、故事和记忆继续存在</p>
    </div>
    <div class="dh-grid">
      <router-link to="/digital-human-chat" v-for="dh in digitalHumans" :key="dh.id" class="dh-card card card-hover p-6">
        <div class="dh-top">
          <img :src="dh.avatar" :alt="dh.name" class="dh-avatar" />
          <div class="dh-info">
            <h3 class="dh-name">{{ dh.name }}</h3>
            <p class="dh-lifespan">{{ dh.lifespan }} · {{ dh.relationship }}</p>
            <div class="dh-status-badge" :class="'status-' + dh.status">
              <span class="status-dot"></span>
              {{ statusLabels[dh.status] }}
            </div>
          </div>
        </div>
        <div class="dh-stats">
          <div class="dh-stat"><span class="dh-stat-num">{{ dh.photoCount }}</span><span>照片</span></div>
          <div class="dh-stat"><span class="dh-stat-num">{{ dh.storyCount }}</span><span>故事</span></div>
          <div class="dh-stat"><span class="dh-stat-num">{{ dh.conversationCount }}</span><span>对话</span></div>
        </div>
        <div class="dh-progress">
          <div class="progress-bar"><div class="progress-fill" :style="{ width: dh.completion + '%' }"></div></div>
          <span class="text-xs text-muted">资料完善度 {{ dh.completion }}%</span>
        </div>
        <button class="btn btn-accent w-full mt-4">开始对话</button>
      </router-link>
    </div>
    <div class="card p-8 mt-8 text-center">
      <h2 class="text-xl font-semibold mb-2">创建我的数字人</h2>
      <p class="text-secondary mb-4">给未来的家人，留下一个完整的你。</p>
      <router-link to="/my-digital-life" class="btn btn-primary">开始记录</router-link>
    </div>
  </div>
</template>

<script setup>
import { digitalHumans } from '@/data/digitalHumans'
const statusLabels = { active: '已激活', preserved: '已保存', building: '建设中' }
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 4px; }
.page-desc { color: var(--color-text-secondary); }
.dh-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.dh-card { text-decoration: none; display: flex; flex-direction: column; gap: 16px; }
.dh-top { display: flex; gap: 16px; align-items: center; }
.dh-avatar { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.dh-name { font-size: 1.125rem; font-weight: 600; }
.dh-lifespan { font-size: 0.875rem; color: var(--color-text-secondary); margin-bottom: 6px; }
.dh-status-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8125rem; font-weight: 500; }
.status-active .status-dot { background: #4ade80; }
.status-preserved .status-dot { background: var(--color-accent); }
.status-building .status-dot { background: #9CA3AF; }
.status-dot { width: 8px; height: 8px; border-radius: 50%; }
.dh-stats { display: flex; gap: 24px; }
.dh-stat { display: flex; flex-direction: column; align-items: center; font-size: 0.8125rem; color: var(--color-text-muted); }
.dh-stat-num { font-size: 1.125rem; font-weight: 700; color: var(--color-text); }
.progress-bar { height: 4px; background: var(--color-bg); border-radius: 2px; overflow: hidden; margin-bottom: 4px; }
.progress-fill { height: 100%; background: var(--color-accent); border-radius: 2px; transition: width 0.5s ease; }
@media (max-width: 1024px) { .dh-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) { .dh-grid { grid-template-columns: 1fr; } }
</style>
