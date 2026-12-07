<template>
  <main class="rus-shop">
    <WebTitulos titulo="Catálogo de productos" />
    <section class="rus-wrap rus-shop__body" aria-label="Productos del catálogo">
      <p v-if="demo" class="rus-shop__note">Catálogo de muestra. Los precios y el stock son referenciales.</p>
      <p v-if="error" role="status">No se pudo cargar el catálogo. <button type="button" @click="refresh()">Reintentar</button></p>
      <div v-else-if="data?.productos.length" class="rus-product-grid">
        <WebTarjetaProducto v-for="producto in data.productos" :key="producto._id" :producto="producto" />
      </div>
      <p v-else-if="status === 'success'">No encontramos productos con esos filtros.</p>
      <div v-else class="rus-product-grid" aria-label="Cargando productos">
        <WebTarjetaProductoSkeleton v-for="position in 8" :key="position" />
      </div>
      <Paginacion v-if="data && data.totalPages > 1" :actualPage="pagina" :totalPages="data.totalPages" emit="changePage" @changePage="pagina = $event" />
    </section>
  </main>
</template>

<script lang="ts" setup>
const route = useRoute();
const demo = useRuntimeConfig().public.demo;
const pagina = ref(1);
const filtros = computed(() => Object.keys(route.query).length > 0 ? route.query : null);
watch(filtros, () => { pagina.value = 1; }, { flush: 'sync' });

const { data, error, status, refresh } = await useFetch<{ productos: { _id: string }[]; totalPages: number }>(
  () => filtros.value ? '/api/productos/busqueda' : '/api/productos',
  {
    method: computed(() => filtros.value ? 'POST' : 'GET'),
    query: computed(() => ({ pagina: pagina.value, porPagina: 12 })),
    body: computed(() => filtros.value ? { atributos: filtros.value } : undefined),
  },
);
</script>

<style scoped>
.rus-shop { background: var(--rus-canvas); }
.rus-shop__body { min-height: 330px; padding-block: 28px 62px; }
.rus-shop__note { margin-bottom: 15px; color: var(--rus-muted); font-size: .92rem; }
</style>
