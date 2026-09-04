<script setup lang="ts">

const props = defineProps<{
  animationRun: number;
}>();

</script>

<template>
  <div :key="animationRun" class="heart-welcome" aria-hidden="true">
    <span v-for="index in 9" :key="index" class="heart-welcome__heart">♥</span>
  </div>
</template>
