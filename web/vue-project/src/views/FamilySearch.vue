<template>
  <div class="search-page">
    <div class="page-header text-center mb-10">
      <h1 class="page-title">家族搜索</h1>
      <p class="page-desc">搜索一个人、一个地方、一段故事……</p>
    </div>
    <div class="search-box card p-6 mb-8">
      <div class="search-input-wrap">
        <svg class="search-icon" viewBox="0 0 20 20" fill="currentColor" width="20" height="20"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
        <input type="text" class="search-input-lg" placeholder="例如：爷爷和奶奶是怎么认识的？" />
      </div>
      <div class="search-tags mt-4">
        <button class="tag" v-for="q in suggestedQueries" :key="q">{{ q }}</button>
      </div>
    </div>
    <div class="search-results card p-6">
      <h2 class="text-lg font-semibold mb-4">搜索结果示例</h2>
      <div class="result-item">
        <span class="text-xs text-accent font-medium uppercase tracking-wide">问题</span>
        <p class="text-secondary mt-1">爷爷和奶奶什么时候认识的？</p>
      </div>
      <div class="result-item mt-4">
        <span class="text-xs text-accent font-medium uppercase tracking-wide">回答</span>
        <p class="text-secondary mt-1">根据家族保存的资料，张大山和李秀兰大约在1963年通过邻居介绍相识，1965年在山东济南结婚。</p>
      </div>
      <div class="result-item mt-4">
        <span class="text-xs text-muted">信息来源</span>
        <div class="flex gap-2 mt-2">
          <span class="tag" v-for="src in sources" :key="src">{{ src }}</span>
        </div>
      </div>
    </div>
    <p class="text-center text-xs text-muted mt-8">AI 不是凭空回答。它是在检索和整理家族记忆。</p>
  </div>
</template>

<script setup>
const suggestedQueries = ['爷爷年轻的时候在哪里工作？', '我们家什么时候搬到北京？', '奶奶最喜欢什么？', '我们家最早来自哪里？']
const sources = ['照片', '语音', '家族故事', '家庭成员信息']
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 2rem; margin-bottom: 8px; }
.page-desc { color: var(--color-text-secondary); font-size: 1.125rem; }
.search-input-wrap { display: flex; align-items: center; gap: 12px; }
.search-icon { color: var(--color-text-muted); flex-shrink: 0; }
.search-input-lg { flex: 1; height: 48px; font-size: 1.0625rem; background: none; border: none; outline: none; color: var(--color-text); }
.search-input-lg::placeholder { color: var(--color-text-muted); }
.search-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.result-item { padding: 16px; background: var(--color-bg); border-radius: var(--radius-sm); }
</style>
