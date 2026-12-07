<template>
  <section class="image-block container" style="display: grid; grid-template-columns: repeat(3, 1fr) ;">
    <img v-for="image in images" :src="image.url" :alt="image.title" class="img-fluid" />
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  images: any,
  columns: number
}>()
</script>