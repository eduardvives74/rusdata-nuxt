<template>
  <WebTitulos :titulo="`${nombreCategoria}`" />
  <div class="container py-3">
    <div class="d-flex row">
      <div class="col-12">
        <div class="row">
          <template v-if="productos">
            <div v-for="producto in productos" :key="producto._id" class="col-6 col-lg-3">
              <WebTarjetaProducto :producto="producto" />
            </div>
          </template>
          <template v-else>
            <div v-for="n in 8" :key="`sk-${n}`" class="col-6 col-lg-3">
              <WebTarjetaProductoSkeleton />
            </div>
          </template>
          <div class="row">
            <div class="col-12 my-2">
              <Paginacion :actualPage="actualPage" :totalPages="totalPages" emit="changePage"
                @changePage="changePagePagel" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const route = useRoute()
const slugs = route.params.slug

const emit = defineEmits(['changePage', 'getProductos'])
const actualPage = ref(1)
const totalPages = ref(1)
const nombreCategoria = ref('')

// Obtener Productos
const productos: any = ref(null)
async function getProductos() {
  const data: any = await $fetch(`/api/productos/catetegoria-producto?pagina=${actualPage.value}&porPagina=12`, {
    method: "POST",
    body: { categorias: slugs, buscarPorMarca: true }
  })
  productos.value = data.productos
  totalPages.value = data.totalPages
  nombreCategoria.value = data.categoriaProducto ? data.categoriaProducto.nombre : 'No se han encontrado productos'
  emit('getProductos')
}
getProductos()

function changePagePagel(page: number) {
  actualPage.value = page;
  getProductos()
  emit('changePage', page)
}
</script>