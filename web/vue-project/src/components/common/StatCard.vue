<template>
  <div class="card p-6 text-center">
    <div class="text-3xl font-bold text-brand-primary">{{ value }}</div>
    <div class="text-text-muted mt-1">{{ label }}</div>
  </div>
</template>

<script setup>
defineProps({
  value: {
    type: [String, Number],
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
})
</script>