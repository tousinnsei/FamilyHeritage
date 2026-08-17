import { createRouter, createWebHistory } from 'vue-router'
import Landing from '../views/Landing.vue'
import AppLayout from '../components/layout/AppLayout.vue'

const routes = [
  {
    path: '/',
    component: Landing,
    meta: { title: '家族记忆' },
  },
  {
    path: '/',
    component: AppLayout,
    children: [
      { path: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '家族首页' } },
      { path: 'family-tree', component: () => import('../views/FamilyTree.vue'), meta: { title: '家族树' } },
      { path: 'family-members', component: () => import('../views/FamilyMembers.vue'), meta: { title: '家族成员' } },
      { path: 'person-profile', component: () => import('../views/PersonProfile.vue'), meta: { title: '人物主页' } },
      { path: 'timeline', component: () => import('../views/Timeline.vue'), meta: { title: '家族时光' } },
      { path: 'family-map', component: () => import('../views/FamilyMap.vue'), meta: { title: '家族地图' } },
      { path: 'memories', component: () => import('../views/Memories.vue'), meta: { title: '家族记忆' } },
      { path: 'stories', component: () => import('../views/Stories.vue'), meta: { title: '家族故事' } },
      { path: 'digital-humans', component: () => import('../views/DigitalHumans.vue'), meta: { title: '数字人中心' } },
      { path: 'digital-human-chat', component: () => import('../views/DigitalHumanChat.vue'), meta: { title: '数字人聊天' } },
      { path: 'digital-human-video', component: () => import('../views/DigitalHumanVideo.vue'), meta: { title: '数字人视频交流' } },
      { path: 'my-digital-life', component: () => import('../views/MyDigitalLife.vue'), meta: { title: '留下我的人生' } },
      { path: 'life-interview', component: () => import('../views/LifeInterview.vue'), meta: { title: 'AI 人生采访' } },
      { path: 'digital-legacy', component: () => import('../views/DigitalLegacy.vue'), meta: { title: '数字遗产' } },
      { path: 'family-search', component: () => import('../views/FamilySearch.vue'), meta: { title: '家族搜索' } },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
