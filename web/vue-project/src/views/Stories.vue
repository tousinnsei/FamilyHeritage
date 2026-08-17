<template>
  <div class="stories-page">
    <div class="page-header mb-8">
      <h1 class="page-title">家族故事</h1>
      <p class="page-desc">每一段故事，都是家族的珍贵遗产</p>
    </div>
    <div class="stories-featured card card-hover mb-6" v-if="featured">
      <div class="stories-featured-img">
        <img :src="featured.cover" :alt="featured.title" />
      </div>
      <div class="stories-featured-body">
        <span class="label">精选故事</span>
        <h2 class="featured-title">{{ featured.title }}</h2>
        <p class="featured-summary">{{ featured.aiSummary }}</p>
        <div class="flex items-center gap-3 mt-4">
          <span class="text-sm text-secondary">{{ featured.author }}</span>
          <span class="text-sm text-muted">·</span>
          <span class="text-sm text-muted">{{ featured.readTime }}</span>
        </div>
      </div>
    </div>
    <div class="stories-grid">
      <div class="story-card card card-hover" v-for="story in otherStories" :key="story.id">
        <div class="story-img"><img :src="story.cover" :alt="story.title" /></div>
        <div class="story-body">
          <h3 class="story-title">{{ story.title }}</h3>
          <p class="story-summary">{{ story.aiSummary }}</p>
          <div class="flex items-center gap-3 mt-3">
            <span class="text-xs text-secondary">{{ story.author }}</span>
            <span class="text-xs text-muted">·</span>
            <span class="text-xs text-muted">{{ story.readTime }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { stories } from '@/data/stories'
const featured = computed(() => stories.find(s => s.featured))
const otherStories = computed(() => stories.filter(s => !s.featured))
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 4px; }
.page-desc { color: var(--color-text-secondary); }
.stories-featured { display: flex; overflow: hidden; }
.stories-featured-img { flex: 0 0 45%; }
.stories-featured-img img { width: 100%; height: 100%; object-fit: cover; }
.stories-featured-body { flex: 1; padding: 40px; display: flex; flex-direction: column; justify-content: center; }
.featured-title { font-family: var(--font-display); font-size: 1.75rem; margin-top: 12px; margin-bottom: 8px; }
.featured-summary { font-size: 1rem; color: var(--color-text-secondary); line-height: 1.7; }
.stories-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.story-card { overflow: hidden; }
.story-img { aspect-ratio: 16/10; overflow: hidden; }
.story-img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.story-card:hover .story-img img { transform: scale(1.05); }
.story-body { padding: 24px; }
.story-title { font-size: 1.0625rem; font-weight: 600; margin-bottom: 6px; }
.story-summary { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; }
@media (max-width: 1024px) { .stories-grid { grid-template-columns: repeat(2, 1fr); } .stories-featured { flex-direction: column; } }
@media (max-width: 768px) { .stories-grid { grid-template-columns: 1fr; } }
</style>
