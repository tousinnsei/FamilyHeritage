<template>
  <header class="top-header">
    <div class="header-left">
      <h1 class="header-title">{{ route.meta.title || '家族记忆' }}</h1>
    </div>
    <div class="header-right">
      <div class="header-search">
        <svg class="search-icon" viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
        <input type="text" placeholder="搜索..." class="search-input" />
      </div>
      <button class="header-btn" title="通知">
        <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg>
      </button>
      <div class="header-avatar">
        <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
      </div>
    </div>
  </header>
</template>

<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<style scoped>
.top-header {
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-divider);
  flex-shrink: 0;
}
.header-left {
  display: flex;
  align-items: center;
}
.header-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-text);
}
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  background-color: var(--color-bg);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  transition: all var(--transition-fast);
}
.header-search:focus-within {
  border-color: var(--color-accent);
  background-color: var(--color-surface);
}
.search-icon {
  color: var(--color-text-muted);
  flex-shrink: 0;
}
.search-input {
  width: 180px;
  height: 100%;
  font-size: 0.875rem;
  background: none;
  border: none;
  outline: none;
  color: var(--color-text);
}
.search-input::placeholder {
  color: var(--color-text-muted);
}
.header-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}
.header-btn:hover {
  background-color: var(--color-bg);
  color: var(--color-text);
}
.header-avatar {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background-color: var(--color-accent-bg);
  color: var(--color-accent-dark);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
}
.header-avatar:hover {
  background-color: var(--color-accent-light);
}
@media (max-width: 768px) {
  .top-header {
    padding: 0 16px;
  }
  .header-search {
    display: none;
  }
}
</style>
