<template>
  <div class="person-profile">
    <div class="profile-hero card p-8 mb-6">
      <div class="profile-main">
        <img :src="person.avatar" :alt="person.name" class="profile-avatar" />
        <div class="profile-info">
          <h1 class="profile-name">{{ person.name }}</h1>
          <p class="profile-years">{{ person.birthYear }}—{{ person.deathYear || '今' }}</p>
          <p class="profile-rel">{{ person.relationship }} · {{ person.occupation || '' }} · {{ person.birthPlace }}</p>
          <p class="profile-bio">{{ person.bio }}</p>
          <router-link to="/digital-human-chat" class="btn btn-accent mt-4">与他对话</router-link>
        </div>
      </div>
    </div>

    <div class="profile-grid">
      <div class="card p-6">
        <h2 class="text-lg font-semibold mb-4">基本信息</h2>
        <div class="info-grid">
          <div class="info-item" v-for="info in basicInfo" :key="info.label">
            <span class="info-label">{{ info.label }}</span>
            <span class="info-value">{{ info.value }}</span>
          </div>
        </div>
      </div>
      <div class="card p-6">
        <h2 class="text-lg font-semibold mb-4">记忆档案</h2>
        <div class="archive-stats">
          <div class="archive-stat">
            <span class="archive-num">{{ person.photoCount }}</span>
            <span class="archive-label">张照片</span>
          </div>
          <div class="archive-stat">
            <span class="archive-num">{{ person.storyCount }}</span>
            <span class="archive-label">个故事</span>
          </div>
          <div class="archive-stat">
            <span class="archive-num">{{ person.memoryCount }}</span>
            <span class="archive-label">份记忆</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { people } from '@/data/people'
const person = people[0]
const basicInfo = computed(() => [
  { label: '性别', value: person.gender === 'male' ? '男' : '女' },
  { label: '出生', value: person.birthYear },
  { label: '逝世', value: person.deathYear || '在世' },
  { label: '籍贯', value: person.birthPlace },
  { label: '职业', value: person.occupation || '—' },
  { label: '居住地', value: person.location },
])
</script>

<style scoped>
.profile-hero { background: var(--color-surface); }
.profile-main { display: flex; gap: 40px; align-items: flex-start; }
.profile-avatar { width: 160px; height: 160px; border-radius: 50%; object-fit: cover; box-shadow: var(--shadow-md); flex-shrink: 0; }
.profile-name { font-family: var(--font-display); font-size: 2rem; margin-bottom: 4px; }
.profile-years { font-size: 1.125rem; color: var(--color-text-secondary); margin-bottom: 4px; }
.profile-rel { font-size: 0.9375rem; color: var(--color-accent-dark); font-weight: 500; margin-bottom: 12px; }
.profile-bio { font-size: 0.9375rem; color: var(--color-text-secondary); line-height: 1.7; max-width: 560px; }
.profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.info-item { display: flex; flex-direction: column; gap: 2px; }
.info-label { font-size: 0.8125rem; color: var(--color-text-muted); }
.info-value { font-size: 0.9375rem; font-weight: 500; color: var(--color-text); }
.archive-stats { display: flex; gap: 32px; }
.archive-stat { display: flex; flex-direction: column; align-items: center; }
.archive-num { font-family: var(--font-display); font-size: 2rem; font-weight: 700; color: var(--color-accent-dark); }
.archive-label { font-size: 0.8125rem; color: var(--color-text-muted); }
@media (max-width: 768px) {
  .profile-main { flex-direction: column; align-items: center; text-align: center; }
  .profile-grid { grid-template-columns: 1fr; }
}
</style>
