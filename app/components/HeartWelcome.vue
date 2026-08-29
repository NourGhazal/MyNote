<script setup lang="ts">
// import { consumeHeartPending } from '~/utils/heart-session'

// const visible = ref(false)

// onMounted(() => {
//   visible.value = consumeHeartPending(sessionStorage)
//   if (visible.value) window.setTimeout(() => { visible.value = false }, 2800)
// })
</script>

<template>
  <div class="heart-welcome" aria-hidden="true">
    <span v-for="index in 9" :key="index" class="heart-welcome__heart">♥</span>
  </div>
</template>
