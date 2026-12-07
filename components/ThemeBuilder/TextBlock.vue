<template>
  <section class="text-block">
    <div class="container">
      <div v-html="props.content"></div>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  content?: string
}>()
</script>

<style lang="scss" scoped>
:deep() {
  h1, h2, h3, h4, h5, h6 {
    margin-bottom: 2rem;
  }
  
  p {
    margin-bottom: 1rem;
  }
}
</style>