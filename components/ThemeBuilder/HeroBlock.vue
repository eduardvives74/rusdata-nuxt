<template>
  <section class="hero" :style="{ backgroundColor: props.backgroundColor, backgroundImage: `url('${props.backgroundImage[0].url || ''}')` }">
    <div class="container">
      <h1>{{ props.title }}</h1>
      <p>{{ props.subtitle }}</p>
      <button v-if="props.buttonText">{{ props.buttonText }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  title?: string
  subtitle?: string
  buttonText?: string
  backgroundColor?: string
  backgroundImage?: []
}>()
</script>