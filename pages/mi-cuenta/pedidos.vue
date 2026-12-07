<template>
  <div>
    <WebTitulos :titulo="`Mi Cuenta`" />
    <div class="container my-3">
      <div class="d-flex">
        <div class="col-12 col-lg-3">
          <h2 class="mb-2">Mi cuenta</h2>
          <ul class="menu-cuenta">
            <li><NuxtLink to="/mi-cuenta">Mi Cuenta</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta/pedidos">Pedidos</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta">Direcciones</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta">Detalles de la cuenta</NuxtLink></li>
            <li><NuxtLink to="/lista-deseos">Lista de deseos</NuxtLink></li>
            <li><NuxtLink to="/comparar">Lista de comparar</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta">Cerrar Sesión</NuxtLink></li>
          </ul>
        </div>
        <div class="col-12 col-lg-9">
          <table class="table-pedidos mt-2">
            <thead>
              <tr>
                <th class="titulo">Pedido</th>
                <th class="fecha-publicacion">Fecha</th>
                <th class="estado">Estado</th>
                <th class="precio">Total</th>
                <th class="opciones"></th>
              </tr>
            </thead>
            <tbody v-if="loading">
              <tr>
                <td colspan="6" class="text-center">Cargando Pedidos</td>
              </tr>
            </tbody>
            <tbody v-else-if="!loading && pedidosErrors.sucess === false">
              <tr>
                <td colspan="6" class="text-center">
                  No hay pedidos cargados.
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr v-for="pedido in pedidos" :key="pedido.nPedido">
                <td class="titulo">
                  #{{ pedido.nPedido }} {{ pedido.nombre }}
                  {{ pedido.apellido }}
                </td>
                <td class="fecha-publicacion">
                  {{ $toDDMMYYYY(pedido.createdAt) }}
                </td>
                <td>
                  <Etiqueta
                    v-if="pedido.estadoPedido === 'Completado'"
                    label="Completado"
                    variant="success"
                  />
                  <Etiqueta
                    v-if="pedido.estadoPedido === 'Incompleto'"
                    label="Incompleto"
                    variant="danger"
                  />
                  <Etiqueta
                    v-if="pedido.estadoPedido === 'Cancelado'"
                    label="Cancelado"
                    variant="danger"
                  />
                  <Etiqueta
                    v-if="pedido.estadoPedido === 'En Espera'"
                    label="En Espera"
                    variant="warning"
                  />
                </td>
                <td>{{ $USD(totalPedido(pedido.productos)) }}</td>
                <td class="opciones">
                  <a :href="`/pedido/${pedido.nPedido}`" target="_blank" class="btn">Ver Pedido</a>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="mt-2 mb-1">
            <Paginacion
              :actualPage="actualPage"
              :totalPages="totalPages"
              emit="changePage"
              @changePage="changePagePagel"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import { userAuthStore } from "~/store/auth";
const authStore = userAuthStore();

const config = useRuntimeConfig();

const authUserData = computed(() => authStore.getAuthData);
//Pagination
const pedidosPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);
const pedidos: any = ref([]);
const pedidosErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);

const emit = defineEmits(["changePage", "getPedidos"]);

function changePagePagel(page: number) {
  actualPage.value = page;
  getPedidos();
  emit("changePage", page);
}

// Obtener Pedidos
async function getPedidos() {
  let response: any = "";
  response = await axios(
    `${config.public.apiBase}/pedidos/usuario/?pagina=${actualPage.value}&porPagina=${pedidosPerPage.value}`,
    {
      method: "GET",
    }
  );
  pedidosErrors.value.sucess = true;
  loading.value = false;
  pedidos.value = response.data.pedidos;
  totalPages.value = response.data.totalPages;
  emit("getPedidos");
}
// Solo cliente: en SSR axios no lleva la cookie de sesión (daría 401).
// El usuario lo saca la API de la sesión, no hace falta mandar el correo.
if (import.meta.client) getPedidos();

const totalPedido = (pedido : any) => {
  let total = 0
  pedido.forEach((producto: any) => {
    total += producto.precio_oferta !== undefined && producto.precio_oferta !== 0 ?
      producto.precio_oferta * producto.cantidad :
      producto.precio_regular * producto.cantidad
  });
  return total
}
</script>

<style lang="scss" scoped>
$div: calc(2rem / 3);

.menu-cuenta {
  a {
    color: inherit;
    text-decoration: none;
    font-weight: 700;
    &:hover {
      color: $primary;
    }
  }
}
</style>