<template>
  <div class="p-3 bg-white rounded-lg hover:shadow-sm transition-shadow">
    <div class="h-24 rounded-lg overflow-hidden mb-2">
      <img :src="memory.image" alt="记忆缩略图" class="w-full h-24 object-cover" />
    </div>
    <p class="text-text-secondary text-sm">{{ memory.title }}</p>
    <p class="text-xs text-text-muted">{{ memory.date }}</p>
  </div>
</template>

<script setup>
defineProps({
  memory: {
    type: Object,
    required: true,
  },
})
</script>
