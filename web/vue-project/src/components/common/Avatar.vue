<template>
  <img 
    :src="avatarUrl" 
    :alt="altText" 
    class="avatar"
    @error="onError"
  />
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
  alt: {
    type: String,
    default: '头像',
  },
})

const avatarUrl = ref(props.src)
const altText = ref(props.alt)

const onError = () => {
  avatarUrl.value = '/assets/placeholder-avatar.jpg'
}
</script>