<template>
  <header class="rus-header">
    <div class="rus-wrap rus-header__main">
      <NuxtLink to="/" class="rus-header__brand" aria-label="Rusdata, inicio">
        <img src="/logo-rusdata.png" width="250" height="81" alt="Rusdata" />
      </NuxtLink>
      <div class="rus-header__search">
        <WebHeaderBusqueda />
      </div>
      <div class="rus-header__tools">
        <WebHeaderUsuarioSidebar />
        <NuxtLink to="/lista-deseos" class="btn btn-alt rus-header__icon" aria-label="Lista de deseos">
          <i class="fa-regular fa-heart" aria-hidden="true"></i>
        </NuxtLink>
        <WebHeaderCarritoSidebar v-if="!modoCatalogo" />
      </div>
    </div>
    <div class="rus-header__nav">
      <div class="rus-wrap">
        <WebMenuPrincipal :menuRoutes="menu" />
      </div>
    </div>
  </header>
</template>

<script lang="ts" setup>
const modoCatalogo = useState('modoCatalogo');
const [{ data: categorias }, { data: marcas }] = await Promise.all([
  useFetch<any[]>('/api/productos/categorias/anidadas'),
  useFetch<any[]>('/api/menu/marcas'),
]);

const menu = computed(() => [
  { url: '/', label: 'Inicio' },
  { url: '/tienda', label: 'Catálogo' },
  { url: '#', label: 'Categorías', childrens: categorias.value ?? [] },
  { url: '#', label: 'Marcas', childrens: marcas.value ?? [] },
  { url: '/nosotros', label: 'Nosotros' },
  { url: '/ventas-corporativas', label: 'Ventas corporativas' },
  { url: '/preguntas-frecuentes', label: 'Ayuda' },
]);
</script>

<style scoped lang="scss">
.rus-header { padding-top: env(safe-area-inset-top); background: #fff; }
.rus-header__main {
  display: grid;
  grid-template-columns: 158px minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(20px, 4vw, 64px);
  min-height: 79px;
}
.rus-header__brand { display: inline-flex; }
.rus-header__brand img { display: block; width: 100%; height: auto; }
.rus-header__tools { display: flex; align-items: center; justify-content: end; gap: 3px; }
.rus-header__tools :deep(.btn-alt) {
  min-width: 42px;
  min-height: 42px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: #fff;
  box-shadow: none;
  color: var(--rus-ink);
}
.rus-header__tools :deep(.btn-alt:hover) { background: var(--rus-canvas); }
.rus-header__icon { display: grid; place-items: center; }
.rus-header__nav { background: var(--rus-graphite); color: white; }
.rus-header__search :deep(input) {
  padding: 0 102px 0 15px;
  height: 43px;
  border: 1px solid var(--rus-line);
  border-radius: 7px;
  background: var(--rus-canvas);
  color: var(--rus-ink);
}
.rus-header__search :deep(.input button) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  right: 4px;
  top: 4px;
  min-height: 35px;
  padding: 0 12px;
  border-radius: 5px;
  box-shadow: none;
}
@media (max-width: 700px) {
  .rus-header__main {
    grid-template-columns: 130px minmax(0, 1fr);
    gap: 9px;
    padding-block: 10px;
  }
  .rus-header__search { grid-column: 1 / -1; grid-row: 2; }
  .rus-header__tools { grid-column: 2; grid-row: 1; }
}
</style>
