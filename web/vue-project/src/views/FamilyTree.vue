<template>
  <div class="family-tree-page">
    <div class="page-header mb-8">
      <h1 class="page-title">家族树</h1>
      <p class="page-desc">四代传承，根深叶茂</p>
    </div>

    <div class="tree-container card p-8">
      <!-- Generation 1: Grandparents -->
      <div class="tree-generation">
        <div class="gen-label">第一代</div>
        <div class="gen-members">
          <div class="tree-node" v-for="person in gen1" :key="person.id">
            <div class="node-avatar lg">
              <img :src="person.avatar" :alt="person.name" />
            </div>
            <div class="node-info">
              <span class="node-name">{{ person.name }}</span>
              <span class="node-years">{{ person.birthYear }}—{{ person.deathYear || '' }}</span>
              <span class="node-rel">{{ person.relationship }}</span>
            </div>
          </div>
        </div>
        <div class="gen-connector">
          <div class="connector-h"></div>
          <div class="connector-v"></div>
        </div>
      </div>

      <!-- Generation 2: Parents -->
      <div class="tree-generation">
        <div class="gen-label">第二代</div>
        <div class="gen-members">
          <div class="tree-node" v-for="person in gen2" :key="person.id">
            <div class="node-avatar md">
              <img :src="person.avatar" :alt="person.name" />
            </div>
            <div class="node-info">
              <span class="node-name">{{ person.name }}</span>
              <span class="node-years">{{ person.birthYear }}—{{ person.deathYear || '' }}</span>
              <span class="node-rel">{{ person.relationship }}</span>
            </div>
          </div>
        </div>
        <div class="gen-connector">
          <div class="connector-h"></div>
          <div class="connector-v"></div>
        </div>
      </div>

      <!-- Generation 3: Children -->
      <div class="tree-generation">
        <div class="gen-label">第三代</div>
        <div class="gen-members">
          <div class="tree-node" v-for="person in gen3" :key="person.id">
            <div class="node-avatar sm">
              <img :src="person.avatar" :alt="person.name" />
            </div>
            <div class="node-info">
              <span class="node-name">{{ person.name }}</span>
              <span class="node-years">{{ person.birthYear }}—{{ person.deathYear || '' }}</span>
              <span class="node-rel">{{ person.relationship }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { people } from '@/data/people'
const gen1 = people.filter(p => p.generation === 1)
const gen2 = people.filter(p => p.generation === 2)
const gen3 = people.filter(p => p.generation === 3)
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
.tree-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  overflow-x: auto;
}
.tree-generation {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.gen-label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-accent-dark);
  margin-bottom: 16px;
}
.gen-members {
  display: flex;
  gap: 40px;
}
.tree-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 16px;
  border-radius: var(--radius-lg);
  transition: all var(--transition-base);
  cursor: pointer;
}
.tree-node:hover {
  background-color: var(--color-bg);
}
.node-avatar {
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--color-surface);
  box-shadow: var(--shadow-sm);
}
.node-avatar.lg { width: 100px; height: 100px; }
.node-avatar.md { width: 80px; height: 80px; }
.node-avatar.sm { width: 64px; height: 64px; }
.node-avatar img { width: 100%; height: 100%; object-fit: cover; }
.node-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.node-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text);
}
.node-years {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
.node-rel {
  font-size: 0.75rem;
  color: var(--color-accent-dark);
  font-weight: 500;
}
.gen-connector {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 40px;
}
.connector-h {
  width: 100px;
  height: 1px;
  background-color: var(--color-accent-light);
}
.connector-v {
  width: 1px;
  height: 100%;
  background-color: var(--color-accent-light);
}
</style>
