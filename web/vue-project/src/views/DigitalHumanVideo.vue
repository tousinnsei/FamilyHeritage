<template>
  <div class="video-page">
    <div class="page-header mb-8">
      <h1 class="page-title">数字人视频交流</h1>
      <p class="page-desc">与数字人面对面交流</p>
    </div>
    <div class="video-layout">
      <div class="video-area card p-8">
        <div class="video-placeholder">
          <img :src="dh.avatar" :alt="dh.name" class="video-avatar" />
          <h2 class="video-name">{{ dh.name }}</h2>
          <p class="video-meta">{{ dh.lifespan }} · {{ dh.relationship }}</p>
          <p class="video-status text-accent mt-2">正在与你交流</p>
        </div>
        <div class="video-controls">
          <button class="btn btn-accent">麦克风</button>
          <button class="btn btn-secondary">摄像头</button>
          <button class="btn btn-ghost">结束通话</button>
        </div>
      </div>
      <div class="video-sidebar">
        <div class="card p-5 mb-4">
          <h3 class="text-sm font-semibold mb-3">选择话题</h3>
          <div class="flex flex-col gap-2">
            <button class="tag tag-outline" v-for="topic in topics" :key="topic">{{ topic }}</button>
          </div>
        </div>
        <div class="card p-5">
          <h3 class="text-sm font-semibold mb-3">你的视频</h3>
          <div class="video-self-placeholder">自己的视频</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { digitalHumans } from '@/data/digitalHumans'
const dh = digitalHumans[0]
const topics = ['童年', '工作', '家庭', '人生故事', '书法']
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 4px; }
.page-desc { color: var(--color-text-secondary); }
.video-layout { display: flex; gap: 24px; }
.video-area { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 480px; }
.video-placeholder { text-align: center; }
.video-avatar { width: 128px; height: 128px; border-radius: 50%; object-fit: cover; margin-bottom: 16px; box-shadow: var(--shadow-lg); }
.video-name { font-family: var(--font-display); font-size: 1.5rem; }
.video-meta { color: var(--color-text-muted); }
.video-controls { display: flex; gap: 12px; margin-top: 32px; }
.video-sidebar { width: 280px; flex-shrink: 0; }
.video-self-placeholder { height: 160px; background: var(--color-bg); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: var(--color-text-muted); font-size: 0.875rem; }
</style>
