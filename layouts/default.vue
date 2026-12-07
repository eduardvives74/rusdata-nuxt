<template>
  <div class="rus-site" :class="{ 'con-bottom-nav': esApp }">
    <WebHeader />
    <div class="rus-site__shell">
      <WebMenuPrincipal />
      <div class="rus-site__content">
        <slot />
        <WebFooter />
      </div>
    </div>
    <WebBottomNav />
  </div>
</template>

<script lang="ts" setup>
const esApp = useRuntimeConfig().public.isApp;
</script>

<style scoped>
.rus-site__shell {
  display: grid;
  grid-template-columns: 57px minmax(0, 1fr);
}
.rus-site__content { min-width: 0; }
.con-bottom-nav { padding-bottom: calc(56px + env(safe-area-inset-bottom)); }
@media (max-width: 760px) {
  .rus-site__shell { grid-template-columns: minmax(0, 1fr); }
}
</style>
