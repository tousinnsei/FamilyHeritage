<template>
  <div class="memories-page">
    <div class="page-header flex items-center justify-between mb-8">
      <div>
        <h1 class="page-title">家族记忆</h1>
        <p class="page-desc">{{ memories.length }} 份珍贵记忆</p>
      </div>
      <div class="flex gap-2">
        <button v-for="cat in categories" :key="cat" :class="['tag', activeCat === cat ? 'tag-accent' : '']" @click="activeCat = cat">{{ cat }}</button>
      </div>
    </div>
    <div class="memories-masonry">
      <div class="memory-card card card-hover" v-for="mem in filteredMemories" :key="mem.id">
        <div class="memory-img-wrap">
          <img :src="mem.image" :alt="mem.title" />
        </div>
        <div class="memory-body">
          <div class="flex items-center gap-2 mb-2">
            <span class="tag tag-accent text-xs">{{ catLabels[mem.category] }}</span>
            <span class="text-xs text-muted">{{ mem.date }}</span>
          </div>
          <h3 class="memory-title">{{ mem.title }}</h3>
          <p class="memory-desc">{{ mem.description }}</p>
          <span class="text-xs text-muted">{{ mem.location }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { memories } from '@/data/memories'
const categories = ['全部', '照片', '视频', '音频', '信件']
const activeCat = ref('全部')
const catLabels = { photo: '照片', video: '视频', audio: '音频', document: '文档', letter: '信件' }
const catMap = { '照片': 'photo', '视频': 'video', '音频': 'audio', '信件': 'letter' }
const filteredMemories = computed(() => {
  if (activeCat.value === '全部') return memories
  return memories.filter(m => m.category === catMap[activeCat.value])
})
</script>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 4px; }
.page-desc { color: var(--color-text-secondary); }
.memories-masonry { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.memory-card { overflow: hidden; }
.memory-img-wrap { aspect-ratio: 4/3; overflow: hidden; }
.memory-img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.memory-card:hover .memory-img-wrap img { transform: scale(1.05); }
.memory-body { padding: 20px; }
.memory-title { font-size: 1rem; font-weight: 600; margin-bottom: 6px; }
.memory-desc { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; margin-bottom: 8px; }
@media (max-width: 1024px) { .memories-masonry { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) { .memories-masonry { grid-template-columns: 1fr; } }
</style>
