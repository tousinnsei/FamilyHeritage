<template>
  <div class="family-members-page">
    <div class="page-header flex items-center justify-between mb-8">
      <div>
        <h1 class="page-title">家族成员</h1>
        <p class="page-desc">{{ people.length }} 位家族成员</p>
      </div>
      <div class="flex gap-2">
        <button v-for="f in filters" :key="f" :class="['tag', activeFilter === f ? 'tag-accent' : '']" @click="activeFilter = f">{{ f }}</button>
      </div>
    </div>

    <div class="members-grid">
      <router-link to="/person-profile" v-for="person in filteredPeople" :key="person.id" class="member-card card card-hover p-6">
        <img :src="person.avatar" :alt="person.name" class="member-avatar" />
        <h3 class="member-name">{{ person.name }}</h3>
        <p class="member-rel">{{ person.relationship }}</p>
        <p class="member-years">{{ person.birthYear }}—{{ person.deathYear || '今' }}</p>
        <p class="member-location">{{ person.location }}</p>
        <div class="member-stats" v-if="person.hasDigitalHuman">
          <span class="tag tag-accent">数字人已创建</span>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { people } from '@/data/people'

const filters = ['全部', '在世', '已故', '有数字人']
const activeFilter = ref('全部')

const filteredPeople = computed(() => {
  switch (activeFilter.value) {
    case '在世': return people.filter(p => !p.deathYear)
    case '已故': return people.filter(p => p.deathYear)
    case '有数字人': return people.filter(p => p.hasDigitalHuman)
    default: return people
  }
})
</script>

<style scoped>
.page-title {
  font-family: var(--font-display);
  font-size: 1.75rem;
  margin-bottom: 4px;
}
.page-desc {
  color: var(--color-text-secondary);
}
.members-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.member-card {
  text-decoration: none;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.member-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 4px;
}
.member-name {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--color-text);
}
.member-rel {
  font-size: 0.875rem;
  color: var(--color-accent-dark);
  font-weight: 500;
}
.member-years {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
.member-location {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
.member-stats {
  margin-top: 4px;
}
@media (max-width: 1024px) {
  .members-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 768px) {
  .members-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
