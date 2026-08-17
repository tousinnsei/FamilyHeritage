<template>
  <div class="card p-4">
    <div class="flex items-center space-x-3">
      <Avatar :src="person.avatar" />
      <div>
        <p class="text-text-primary font-medium">{{ person.name }}</p>
        <p class="text-text-muted text-sm">{{ person.relationship }} {{ person.birthYear }}{{ person.deathYear ? '—' + person.deathYear : '' }}</p>
      </div>
    </div>
    <div class="mt-3">
      <Tag v-if="person.hasDigitalHuman" label="数字人可用" />
      <Tag v-else label="待创建" class="bg-bg-soft text-text-primary" />
    </div>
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
