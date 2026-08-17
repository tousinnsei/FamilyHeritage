<template>
  <div class="group relative h-full">
    <div class="absolute inset-0">
      <img :src="story.cover" alt="故事封面" class="w-full h-48 object-cover rounded-lg" />
    </div>
    
    <div class="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-transparent to-transparent">
      <h3 class="text-font-medium text-white">{{ story.title }}</h3>
      <p class="text-sm text-white/80 mt-1">{{ story.aiSummary }}</p>
    </div>
    
    <div class="relative p-4 bg-white">
      <div class="flex items-start space-x-3">
        <Avatar :src="'/assets/placeholder-grandfather.jpg'" class="w-8 h-8" />
        <div>
          <p class="text-text-primary font-medium">{{ story.persons[0] }}</p>
          <p class="text-xs text-text-muted">{{ story.date }}</p>
        </div>
      </div>
      <p class="text-text-secondary text-sm mt-2 line-clamp-2">{{ story.content }}</p>
    </div>
  </div>
</template>

<script setup>
import Avatar from '@/components/common/Avatar.vue'

defineProps({
  story: {
    type: Object,
    required: true,
  },
})
</script>
