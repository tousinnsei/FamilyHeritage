<template>
  <div class="interview-page">
    <div class="page-header text-center mb-10">
      <h1 class="page-title">AI 人生采访</h1>
      <p class="page-desc">我会陪你，一点一点记录你的一生。</p>
    </div>
    <div class="interview-layout">
      <div class="interview-sidebar">
        <div class="card p-5 mb-4">
          <h3 class="text-sm font-semibold mb-3">采访进度</h3>
          <div class="progress-label"><span>12 / 40</span><span class="text-accent">30%</span></div>
          <div class="progress-bar mb-4"><div class="progress-fill" style="width: 30%"></div></div>
          <div class="chapter-list">
            <div class="chapter-item" v-for="(ch, i) in chapters" :key="ch" :class="{ done: i < 3, active: i === 3 }">
              <span class="chapter-check" v-if="i < 3">✓</span>
              <span class="chapter-check" v-else-if="i === 3">○</span>
              <span class="chapter-check" v-else>·</span>
              <span>{{ ch }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="interview-main card p-8">
        <div class="interview-question">
          <span class="label mb-4">第四个问题</span>
          <h2 class="question-text">你人生中最重要的一次选择是什么？</h2>
          <p class="text-secondary mt-2 mb-6">请慢慢回忆，用你自己的方式回答。</p>
          <textarea class="interview-textarea" rows="6" placeholder="写下你的回答……"></textarea>
          <div class="flex gap-3 mt-4">
            <button class="btn btn-primary">保存回答</button>
            <button class="btn btn-secondary">用语音回答</button>
          </div>
        </div>
      </div>
      <div class="interview-right">
        <div class="card p-5">
          <h3 class="text-sm font-semibold mb-3">人生章节</h3>
          <div class="flex flex-col gap-1">
            <span class="chapter-tag tag tag-accent" v-for="ch in rightChapters" :key="ch">{{ ch }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const chapters = ['我的童年', '我的父母', '我的爱情', '我的家庭', '我想对孩子说', '人生感悟', '给未来的寄语']
const rightChapters = ['童年', '家庭', '爱情', '事业', '价值观', '人生教训', '未来期望']
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 2rem; margin-bottom: 8px; }
.page-desc { color: var(--color-text-secondary); font-size: 1.125rem; }
.interview-layout { display: flex; gap: 24px; }
.interview-sidebar { width: 240px; flex-shrink: 0; }
.interview-main { flex: 1; }
.interview-right { width: 220px; flex-shrink: 0; }
.progress-label { display: flex; justify-content: space-between; font-size: 0.875rem; margin-bottom: 8px; }
.progress-bar { height: 4px; background: var(--color-bg); border-radius: 2px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--color-accent); border-radius: 2px; }
.chapter-list { display: flex; flex-direction: column; gap: 6px; }
.chapter-item { display: flex; align-items: center; gap: 8px; font-size: 0.875rem; color: var(--color-text-muted); padding: 6px 8px; border-radius: var(--radius-xs); }
.chapter-item.done { color: var(--color-accent-dark); }
.chapter-item.active { background: var(--color-accent-bg); color: var(--color-accent-dark); font-weight: 500; }
.chapter-check { width: 16px; text-align: center; flex-shrink: 0; }
.question-text { font-family: var(--font-display); font-size: 1.5rem; font-weight: 600; }
.interview-textarea { width: 100%; padding: 16px; border: 1px solid var(--color-border); border-radius: var(--radius-md); font-family: inherit; font-size: 1rem; line-height: 1.7; resize: vertical; background: var(--color-bg); color: var(--color-text); }
.interview-textarea:focus { border-color: var(--color-accent); outline: none; box-shadow: 0 0 0 3px var(--color-accent-bg); }
.chapter-tag { width: 100%; justify-content: flex-start; }
</style>
