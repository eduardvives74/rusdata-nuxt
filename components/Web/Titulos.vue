<template>
  <div class="rus-page-title">
    <div class="rus-wrap">
      <h1>{{ titulo }}</h1>
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{ titulo: string }>();
</script>

<style scoped>
.rus-page-title {
  padding-block: clamp(30px, 5.6vw, 72px);
  border-bottom: 1px solid var(--rus-line);
  background: var(--rus-canvas);
}
.rus-page-title h1 {
  color: var(--rus-ink);
  font-size: clamp(2rem, 4.5vw, 3.85rem);
  font-weight: 650;
  letter-spacing: -.06em;
  line-height: 1.05;
}
</style>
