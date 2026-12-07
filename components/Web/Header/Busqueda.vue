<template>
  <div class="form-busqueda">
    <form @submit.prevent="buscarProductos">
      <div class="input">
        <input type="text" aria-label="Buscar productos" placeholder="Buscar por producto, marca o código" @input="busquedaRapida" @focus="mostrarBusqueda"
          v-model="queryBusqueda">
        <button type="submit"><i class="fa fa-search" aria-hidden="true"></i> <span>Buscar</span></button>
      </div>
      <transition name="slide-fade-top" mode="out-in">
        <div v-if="buscando === true" class="busqueda-rapida">
          <div v-if="loading === false && queryBusqueda === ''" class="busqueda-box">
            <p>Escriba algo para buscar entre nuestros productos.</p>
          </div>
          <div v-if="loading === false && queryBusqueda !== '' && productos.length === 0" class="busqueda-box">
            <p>No se han encontrado productos con "{{ queryBusqueda }}".</p>
          </div>
          <div v-if="loading === true" class="busqueda-box">
            <p>Buscando Productos...</p>
          </div>
          <div v-if="loading === false && productos.length > 0" class="busqueda-box">
            <NuxtLink v-for="producto in productos" :key="producto._id" :to="`/producto/${producto.slug}`"
              class="producto-busqueda d-flex" @click="ocultarBusqueda">
              <div class="col-2">
                <NuxtImg v-if="producto.imagenPrincipal?.url" provider="localProvider" format="webp"
                  :src="producto.imagenPrincipal.url" :placeholder="[50, 25, 75, 5]" sizes="sm:100px" fit="cover"
                  loading="lazy" class="img-fluid" />
                <NuxtImg v-else provider="localProvider" format="webp" src="/img/placeholder.webp"
                  :placeholder="[50, 25, 75, 5]" sizes="sm:100px" fit="cover" loading="lazy" class="img-fluid" />
              </div>
              <div class="col-10">
                <h2>{{ producto.nombre }}</h2>
                <div>SKU: {{ producto.sku }}</div>
                <div v-if="!modoCatalogo" class="d-flex">
                  <h3 class="col-6">
                    {{ producto.precio_oferta !== 0 ? $USD(producto.precio_oferta) : $USD(producto.precio_regular) }}
                  </h3>
                </div>
              </div>
            </NuxtLink>
          </div>
          <button type="button" @click="buscarProductos" class="btn-buscar"><i class="fa fa-search"
              aria-hidden="true"></i> Buscar</button>
          <button type="button" @click="ocultarBusqueda" class="btn-alt btn-cerrar"><i class="fa fa-times"
              aria-hidden="true"></i> Cerrar</button>
        </div>
      </transition>
    </form>
  </div>
</template>

<script lang="ts" setup>
const router = useRouter();

const modoCatalogo = useState('modoCatalogo')
const loading = ref(false)
const productos: any = ref([])
const queryBusqueda = ref('')
const buscando = ref(false)

const mostrarBusqueda = function () {
  buscando.value = true
}

const ocultarBusqueda = function () {
  buscando.value = false
}

const busquedaRapida = async function () {
  productos.value = []
  loading.value = true
  if (queryBusqueda.value !== '') {
    const data: any = await $fetch('/api/productos/busqueda?pagina=1&porPagina=4', {
      method: "POST",
      body: { busqueda: queryBusqueda.value }
    })

    if (data.productos !== undefined) {
      productos.value = data.productos
    }
  }
  loading.value = false
}

const buscarProductos = function () {
  ocultarBusqueda()
  const term = queryBusqueda.value.trim()
  if (term) router.push('/busqueda/' + encodeURIComponent(term))
}
</script>

<style lang="scss" scoped>
.form-busqueda {
  position: relative;
  width: 100%;

  input {
    height: 100%;
  }

  .input {
    button {
      position: absolute;
      right: 5px;
      top: 4px;
    }
  }
}

.busqueda-rapida {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background-color: white;
  box-shadow: 0 0 20px rgba($color: $primary, $alpha: 0.2);
  z-index: 10;

  .busqueda-box {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    border: 1px solid $primary;
    padding: 1rem;

    .producto-busqueda {
      text-decoration: none;
      color: inherit;
    }
  }

  .btn-buscar {
    width: 100%;
    padding: 10px 0;
  }

  .btn-cerrar {
    width: 100%;
    padding: 10px 0;
    background: white;
  }
}
</style>