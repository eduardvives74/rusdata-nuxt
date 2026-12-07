<template>
  <header class="rus-header">
    <div class="rus-header__main">
      <NuxtLink to="/" class="rus-header__brand" aria-label="Rusdata, inicio">
        <img src="/logo-rusdata.png" width="250" height="81" alt="Rusdata" />
      </NuxtLink>
      <WebHeaderLocation class="rus-header__location" />
      <div class="rus-header__search">
        <WebHeaderBusqueda />
      </div>
      <div class="rus-header__tools">
        <NuxtLink to="/lista-deseos" class="btn btn-alt rus-header__icon" aria-label="Lista de deseos">
          <i class="fa-regular fa-heart" aria-hidden="true"></i>
        </NuxtLink>
        <WebHeaderCarritoSidebar v-if="!modoCatalogo" />
        <WebHeaderUsuarioSidebar />
      </div>
    </div>
  </header>
</template>

<script lang="ts" setup>
const modoCatalogo = useState('modoCatalogo');
</script>

<style scoped lang="scss">
.rus-header {
  position: relative;
  z-index: 20;
  padding-top: env(safe-area-inset-top);
  background: var(--rus-navy);
  color: white;
}
.rus-header__main {
  display: grid;
  grid-template-columns: clamp(125px, 10.5vw, 164px) max-content minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(14px, 3.6vw, 58px);
  min-height: 64px;
  padding: 8px clamp(16px, 2.2vw, 36px);
}
.rus-header__brand {
  display: block;
  width: min(100%, 142px);
  aspect-ratio: 250 / 47;
  overflow: hidden;
  mix-blend-mode: screen;
}
.rus-header__brand img {
  display: block;
  width: 100%;
  height: auto;
  filter: grayscale(1) invert(1) brightness(2.65);
}
.rus-header__tools { display: flex; align-items: center; justify-content: end; gap: 4px; }
.rus-header__tools > :deep(.btn-alt) {
  display: grid;
  min-width: 40px;
  min-height: 40px;
  padding: 0 9px;
  place-items: center;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  box-shadow: none;
  color: white;
  font-size: .9rem;
}
.rus-header__tools > :deep(.btn-alt:hover),
.rus-header__tools > :deep(.btn-alt:focus-visible) { background: #ffffff1c; }
.rus-header__tools > :deep(.login-btn span) { display: none; }
.rus-header__tools > :deep(.login-btn i) { display: block; }
.rus-header__main :deep(:focus-visible) { outline-color: #91d9ff; }
.rus-header__search :deep(input) {
  height: 38px;
  padding: 0 86px 0 13px;
  border: 0;
  border-radius: 6px;
  background: white;
  color: var(--rus-ink);
}
.rus-header__search :deep(.input button) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  inset: 0 0 0 auto;
  min-height: 38px;
  padding: 0 12px;
  border: 0;
  border-radius: 0 6px 6px 0;
  background: var(--rus-blue);
  color: white;
  box-shadow: none;
  font-size: .82rem;
}
.rus-header__search :deep(.input button:hover) { background: #07597f; }
.rus-header__search :deep(.busqueda-rapida) {
  border-radius: 0 0 8px 8px;
  color: var(--rus-ink);
}
@media (max-width: 930px) {
  .rus-header__main { grid-template-columns: 128px minmax(78px, max-content) minmax(0, 1fr) auto; gap: 12px; }
  .rus-header__location { max-width: 120px; }
}
@media (max-width: 600px) {
  .rus-header__main {
    grid-template-columns: clamp(85px, 28vw, 114px) minmax(0, 1fr) auto;
    gap: 6px;
    padding-block: 7px 10px;
  }
  .rus-header__brand { grid-column: 1 / 3; grid-row: 1; max-width: 130px; }
  .rus-header__location { grid-column: 1; grid-row: 2; }
  .rus-header__search { grid-column: 2 / -1; grid-row: 2; }
  .rus-header__tools { grid-column: 3; grid-row: 1; }
  .rus-header__search :deep(input) { padding-right: 42px; }
  .rus-header__search :deep(.input button span) { display: none; }
}
</style>
