<template>
  <div class="dashboard">
    <div class="welcome-section mb-10">
      <h1 class="welcome-title">早上好，林先生</h1>
      <p class="welcome-desc">欢迎回到你的家族。这里有最新的家族动态。</p>
    </div>

    <!-- Stats -->
    <div class="stats-grid mb-10">
      <div class="stat-card card p-6">
        <div class="stat-value">4</div>
        <div class="stat-label">世代传承</div>
      </div>
      <div class="stat-card card p-6">
        <div class="stat-value">28</div>
        <div class="stat-label">家族成员</div>
      </div>
      <div class="stat-card card p-6">
        <div class="stat-value">126</div>
        <div class="stat-label">珍贵记忆</div>
      </div>
      <div class="stat-card card p-6">
        <div class="stat-value">18</div>
        <div class="stat-label">家族故事</div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="dashboard-grid">
      <!-- Left: Recent Memories -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-lg font-semibold">最近的记忆</h2>
          <router-link to="/memories" class="text-sm text-accent">查看全部</router-link>
        </div>
        <div class="memories-grid">
          <div class="memory-thumb" v-for="memory in recentMemories" :key="memory.id">
            <img :src="memory.image" :alt="memory.title" />
            <div class="memory-thumb-info">
              <span class="text-xs text-secondary">{{ memory.date }}</span>
              <span class="text-xs font-medium">{{ memory.title }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Activity -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-lg font-semibold">最近活动</h2>
        </div>
        <div class="activity-list">
          <div class="activity-item" v-for="(activity, index) in recentActivities" :key="index">
            <div class="activity-dot"></div>
            <div class="activity-content">
              <p class="activity-text"><strong>{{ activity.user }}</strong> {{ activity.action }}</p>
              <span class="activity-time">{{ activity.time }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Family Tree Preview -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-lg font-semibold">家族树</h2>
          <router-link to="/family-tree" class="text-sm text-accent">查看完整</router-link>
        </div>
        <div class="mini-tree">
          <div class="mini-tree-row">
            <div class="mini-avatar"><img src="https://images.unsplash.com/photo-1581579438747-104c53d7fbc4?w=80&h=80&fit=crop&crop=face" alt=""/></div>
            <span class="mini-name">张大山</span>
            <span class="mini-dot">+</span>
            <div class="mini-avatar"><img src="https://images.unsplash.com/photo-1559523161-0fc0d8b38a7a?w=80&h=80&fit=crop&crop=face" alt=""/></div>
            <span class="mini-name">李秀兰</span>
          </div>
          <div class="mini-line"></div>
          <div class="mini-tree-row">
            <div class="mini-avatar sm"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face" alt=""/></div>
            <span class="mini-name">张明</span>
            <span class="mini-dot">+</span>
            <div class="mini-avatar sm"><img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face" alt=""/></div>
            <span class="mini-name">王芳</span>
          </div>
          <div class="mini-line"></div>
          <div class="mini-tree-row">
            <div class="mini-avatar xs"><img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=48&h=48&fit=crop&crop=face" alt=""/></div>
            <div class="mini-avatar xs"><img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=48&h=48&fit=crop&crop=face" alt=""/></div>
          </div>
        </div>
      </div>

      <!-- Upcoming Dates -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-lg font-semibold">家族重要日期</h2>
        </div>
        <div class="dates-list">
          <div class="date-item" v-for="date in upcomingDates" :key="date.label">
            <div class="date-badge">
              <span class="date-month">{{ formatMonth(date.date) }}</span>
              <span class="date-day">{{ formatDay(date.date) }}</span>
            </div>
            <div class="date-info">
              <span class="date-label">{{ date.label }}</span>
              <span class="date-person">{{ date.person }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { recentActivities, upcomingDates } from '@/data/family'
import { memories } from '@/data/memories'

const recentMemories = memories.slice(0, 6)

function formatMonth(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('zh-CN', { month: 'short' })
}
function formatDay(dateStr) {
  const d = new Date(dateStr)
  return d.getDate()
}
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}
.welcome-title {
  font-family: var(--font-display);
  font-size: 1.75rem;
  margin-bottom: 4px;
}
.welcome-desc {
  font-size: 1rem;
  color: var(--color-text-secondary);
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.stat-card {
  text-align: center;
}
.stat-value {
  font-family: var(--font-display);
  font-size: 2.25rem;
  font-weight: 700;
  color: var(--color-accent-dark);
  line-height: 1;
  margin-bottom: 6px;
}
.stat-label {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}
.dashboard-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 24px;
}
.memories-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.memory-thumb {
  border-radius: var(--radius-md);
  overflow: hidden;
  aspect-ratio: 1;
}
.memory-thumb img {
  width: 100%;
  height: 70%;
  object-fit: cover;
}
.memory-thumb-info {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.activity-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.activity-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--color-accent);
  margin-top: 6px;
  flex-shrink: 0;
}
.activity-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.activity-text {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
}
.activity-text strong {
  color: var(--color-text);
  font-weight: 500;
}
.activity-time {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
.mini-tree {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 0;
}
.mini-tree-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.mini-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid var(--color-surface);
}
.mini-avatar.sm { width: 40px; height: 40px; }
.mini-avatar.xs { width: 32px; height: 32px; }
.mini-avatar img { width: 100%; height: 100%; object-fit: cover; }
.mini-name {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}
.mini-dot {
  color: var(--color-text-muted);
  font-size: 0.75rem;
}
.mini-line {
  width: 1px;
  height: 16px;
  background-color: var(--color-accent-light);
}
.dates-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.date-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  border-radius: var(--radius-sm);
  transition: background-color var(--transition-fast);
}
.date-item:hover {
  background-color: var(--color-bg);
}
.date-badge {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-sm);
  background-color: var(--color-accent-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.date-month {
  font-size: 0.6875rem;
  color: var(--color-accent-dark);
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.05em;
}
.date-day {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-accent-dark);
  line-height: 1;
}
.date-info {
  display: flex;
  flex-direction: column;
}
.date-label {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--color-text);
}
.date-person {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
@media (max-width: 1024px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
  .dashboard-grid { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .stats-grid { grid-template-columns: 1fr; }
  .memories-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
