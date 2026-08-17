<template>
  <div class="legacy-page">
    <div class="page-header text-center mb-10">
      <h1 class="page-title">数字遗产</h1>
      <p class="page-desc">让你留下的故事，在未来被你所爱的人看见。</p>
    </div>
    <div class="legacy-grid">
      <div class="card p-6" v-for="item in legacyItems" :key="item.title">
        <div class="legacy-icon">{{ item.icon }}</div>
        <h3 class="legacy-title">{{ item.title }}</h3>
        <p class="legacy-desc">{{ item.desc }}</p>
        <span class="tag tag-accent mt-2">{{ item.status }}</span>
      </div>
    </div>
    <div class="card p-8 mt-8">
      <div class="grid grid-cols-2 gap-8">
        <div>
          <h2 class="text-lg font-semibold mb-4">权限设置</h2>
          <div class="flex flex-col gap-3">
            <div class="access-item" v-for="a in accessList" :key="a.role">
              <span class="access-role">{{ a.role }}</span>
              <span class="tag tag-accent">{{ a.access }}</span>
            </div>
          </div>
        </div>
        <div>
          <h2 class="text-lg font-semibold mb-4">开放方式</h2>
          <div class="flex gap-3">
            <span class="tag" v-for="m in methods" :key="m">{{ m }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const legacyItems = [
  { icon: '📸', title: '照片', desc: '你的珍贵影像', status: '126 张已保存' },
  { icon: '📖', title: '故事', desc: '你的人生故事', status: '18 篇已保存' },
  { icon: '🎤', title: '声音', desc: '你的真实声音', status: '3 段录音' },
  { icon: '👤', title: '数字人', desc: '你的数字分身', status: '已激活' },
  { icon: '💌', title: '家书', desc: '写给家人的信', status: '1 封已保存' },
  { icon: '🎬', title: '视频', desc: '珍贵的视频记忆', status: '5 个视频' },
]
const accessList = [
  { role: '孩子', access: '可以访问' },
  { role: '配偶', access: '可以访问' },
  { role: '指定家人', access: '可以访问' },
]
const methods = ['去世后开放', '指定日期开放', '永不开放']
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 2rem; margin-bottom: 8px; }
.page-desc { color: var(--color-text-secondary); font-size: 1.125rem; }
.legacy-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.legacy-card { text-align: center; }
.legacy-icon { font-size: 2rem; margin-bottom: 12px; }
.legacy-title { font-size: 1.0625rem; font-weight: 600; margin-bottom: 4px; }
.legacy-desc { font-size: 0.875rem; color: var(--color-text-secondary); }
.access-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--color-divider); }
.access-role { font-size: 0.9375rem; font-weight: 500; }
@media (max-width: 768px) { .legacy-grid { grid-template-columns: repeat(2, 1fr); } }
</style>
