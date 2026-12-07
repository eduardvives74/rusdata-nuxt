<template>
  <div class="full-height bg-gray">
    <div class="row justify-between px-0">
      <PanelNavBar />
      <div class="panel-page py-1 px-2">
        <PanelTopBar />
        <div class="content-wrapper">
          <transition name="fade-in" mode="out-in">
            <div :key="routeKey">
              <slot />
            </div>
          </transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Computed para tener más control sobre cuándo se ejecuta la transición
const route = useRoute()
const routeKey = computed(() => route.fullPath)
</script>

<style lang="scss" scoped>
.panel-page {
  width: calc(100% - 200px - 2rem);
  margin: 0 auto 0 calc(200px + 2rem);
}

// Desde tablet el menú es off-canvas, el contenido ocupa todo el ancho.
@media screen and (max-width: 991px) {
  .panel-page {
    width: 100%;
    margin: 0;
  }
}

.content-wrapper {
  position: relative;
}
</style>