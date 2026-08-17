<template>
  <span class="tag">
    <svg class="w-2 h-2 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M9.05 4.1A1 1 0 0110 5h.01a1 1 0 011 .1l5 4.99a1 1 0 01-.02.93l-2.88 1.5a1 1 0 01-.85.55l-5.5-1.1a1 1 0 01-.65-.49l.95-4.55a1 1 0 01-.1-.93zM9.5 9.05a1 1 0 01.95 1H19a1 1 0 010 2H5.05a1 1 0 01-.95-1H1.5a1 1 0 01-.95-1l.06-1.06a1 1 0 011.41-1.41l4.36 4.36a1 1 0 010 1.41z"/></svg>
    {{ label }}
  </span>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true,
  },
})
</script>