<template>
  <div class="app-layout" :class="{ 'is-landing': isLanding }">
    <template v-if="isLanding">
      <router-view />
    </template>
    <template v-else>
      <Sidebar />
      <div class="app-main">
        <TopHeader />
        <main class="app-content">
          <router-view />
        </main>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './Sidebar.vue'
import TopHeader from './TopHeader.vue'

const route = useRoute()
const isLanding = computed(() => route.path === '/')
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
}
.app-layout.is-landing {
  display: block;
}
.app-layout:not(.is-landing) {
  display: flex;
  background-color: var(--color-bg);
}
.app-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin-left: var(--sidebar-width);
}
.app-content {
  flex: 1;
  padding: 32px 40px;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
}
@media (max-width: 1024px) {
  .app-main {
    margin-left: 0;
  }
}
@media (max-width: 768px) {
  .app-content {
    padding: 16px;
  }
}
</style>
