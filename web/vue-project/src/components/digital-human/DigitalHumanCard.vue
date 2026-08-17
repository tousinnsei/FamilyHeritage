<template>
  <div class="card p-4 flex items-center space-x-3">
    <Avatar :src="human.avatar" />
    <div class="flex-1">
      <p class="text-text-primary font-medium truncate">{{ human.name }}</p>
      <p class="text-xs text-text-secondary">{{ human.lifespan }}</p>
      <p class="text-xs text-text-secondary">{{ human.relationship }}</p>
    </div>
    <div>
      <div class="text-xs text-brand-primary font-medium">数字人生资料 {{ human.completion }}%</div>
      <div class="text-xs text-text-secondary">可以交流</div>
    </div>
    <button class="px-4 py-1 text-xs btn-primary mt-2">开始聊天</button>
  </div>
</template>

<script setup>
import Avatar from '@/components/common/Avatar.vue'

defineProps({
  human: {
    type: Object,
    required: true,
  },
})
</script>
