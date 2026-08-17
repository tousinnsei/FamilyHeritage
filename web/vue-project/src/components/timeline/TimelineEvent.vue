<template>
  <div class="timeline-item" :class="itemClass">
    <div class="flex items-start space-x-3">
      <div class="timeline-dot"></div>
      <div class="flex-1">
        <div class="flex items-center space-x-2 mb-1">
          <span class="text-xs text-text-primary font-medium">{{ event.type }}</span>
          <span class="text-xs text-text-secondary">{{ event.year }}</span>
        </div>
        <h3 class="text-font-medium text-text-primary">{{ event.title }}</h3>
        <p class="text-text-muted text-sm">{{ event.location }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  event: {
    type: Object,
    required: true,
  },
})

const itemClass = computed(() => {
  if (props.event.type === 'birth') return 'timeline-birth'
  if (props.event.type === 'marriage') return 'timeline-marriage'
  if (props.event.type === 'death') return 'timeline-death'
  return ''
})
</script>