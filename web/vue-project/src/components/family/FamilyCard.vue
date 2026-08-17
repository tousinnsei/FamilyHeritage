<template>
  <div class="card p-4 flex items-center space-x-3">
    <Avatar :src="person.avatar" />
    <div class="flex-1">
      <p class="text-text-primary font-medium truncate">{{ person.name }}</p>
      <p class="text-text-muted text-sm">{{ person.relationship }}</p>
    </div>
    <Tag v-if="person.hasDigitalHuman" label="数字人可用" />
  </div>
</template>

<script setup>
import Avatar from '@/components/common/Avatar.vue'
import Tag from '@/components/common/Tag.vue'

defineProps({
  person: {
    type: Object,
    required: true,
  },
})
</script>
