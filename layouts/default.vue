<template>
  <div class="rus-site" :class="{ 'con-bottom-nav': esApp }">
    <WebHeader />
    <slot />
    <WebFooter />
    <WebBottomNav />
  </div>
</template>

<script lang="ts" setup>
const esApp = useRuntimeConfig().public.isApp;
</script>

<style lang="scss" scoped>
.con-bottom-nav {
  // Reserva el alto de la barra fija para que el footer y el último producto
  // no queden tapados.
  padding-bottom: calc(56px + env(safe-area-inset-bottom));
}
</style>
