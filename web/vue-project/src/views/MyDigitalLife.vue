<template>
  <div class="dl-page">
    <div class="page-header text-center mb-10">
      <h1 class="page-title">留下我的人生</h1>
      <p class="page-desc">给未来的家人，留下一个完整的你。</p>
    </div>
    <div class="dl-progress card p-6 mb-8">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm font-medium">你的数字人生完成度</span>
        <span class="text-sm text-accent font-semibold">68%</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width: 68%"></div></div>
    </div>
    <div class="dl-grid">
      <div class="dl-card card card-hover p-6" v-for="item in lifeItems" :key="item.title">
        <div class="dl-icon">{{ item.icon }}</div>
        <h3 class="dl-title">{{ item.title }}</h3>
        <p class="dl-desc">{{ item.desc }}</p>
        <span class="text-xs text-muted">{{ item.count }}</span>
      </div>
    </div>
    <div class="text-center mt-10">
      <router-link to="/life-interview" class="btn btn-primary btn-lg">继续人生采访</router-link>
    </div>
  </div>
</template>

<script setup>
const lifeItems = [
  { icon: '🎤', title: '我的声音', desc: '保存你的真实声音', count: '3 段录音' },
  { icon: '📝', title: '我的人生', desc: '记录你经历过的事情', count: '12 个章节' },
  { icon: '📖', title: '我的故事', desc: '童年、爱情、家庭与人生', count: '6 个故事' },
  { icon: '📸', title: '我的照片', desc: '记录生活点滴', count: '24 张照片' },
  { icon: '💌', title: '给孩子的话', desc: '留给未来的一封信', count: '1 封信' },
  { icon: '👤', title: '我的数字人', desc: '让未来的家人能够与你交流', count: '完善度 15%' },
]
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 2rem; margin-bottom: 8px; }
.page-desc { color: var(--color-text-secondary); font-size: 1.125rem; }
.progress-bar { height: 6px; background: var(--color-bg); border-radius: 3px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--color-accent); border-radius: 3px; }
.dl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.dl-card { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 32px 24px; }
.dl-icon { font-size: 2rem; margin-bottom: 4px; }
.dl-title { font-size: 1.0625rem; font-weight: 600; }
.dl-desc { font-size: 0.875rem; color: var(--color-text-secondary); }
@media (max-width: 768px) { .dl-grid { grid-template-columns: repeat(2, 1fr); } }
</style>
