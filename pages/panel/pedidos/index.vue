<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Pedidos</h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-12">
          <h2>Lista de Pedidos</h2>
        </div>
        <div class="col-12">
          <div class="d-flex">
            <div class="col-4">
              <transition name="fade-in-fast" mode="out-in">
                <button
                  v-if="pedidosSeleccionados.length > 0"
                  class="btn btn-danger mt-1"
                  @click="eliminarPedidosSeleccionados"
                >
                  Eliminar Seleccionados
                </button>
              </transition>
            </div>
            <div class="col-8">
              <div class="input">
                <label for=""><strong>Buscar Pedido:</strong> </label>
                <input
                  type="text"
                  @input="buscarPedidos"
                  v-model="queryPedidos"
                />
              </div>
            </div>
          </div>

          <table class="table-pedidos mt-2">
            <thead>
              <tr>
                <th>
                  <input type="checkbox" @click="selectAllBox($event)" />
                </th>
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
                <td class="text-center">
                  <input
                    type="checkbox"
                    name="pedidos-eliminar"
                    :id="pedido._id"
                    :value="pedido._id"
                    v-model="pedidosSeleccionados"
                  />
                </td>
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
                  <button
                    class="btn opciones-btn"
                    @click="showOptions(pedido.nPedido)"
                    :class="optActiva === pedido.nPedido ? 'mostrar' : ''"
                  >
                    <i class="fas fa-tools"></i>
                    <span>Opciones</span>
                    <transition name="fade-in" mode="out-in">
                      <div class="sub-items">
                        <NuxtLink
                          :to="`/panel/pedidos/${pedido.nPedido}`"
                          class="btn-alt opcion"
                          ><i class="fa fa-pencil" aria-hidden="true"></i>
                          <span>Editar</span>
                        </NuxtLink>
                        <NuxtLink
                          :to="`/panel/pedidos/${pedido.nPedido}`"
                          class="btn-alt opcion"
                          ><i class="fa fa-eye" aria-hidden="true"></i>
                          <span>Ver</span></NuxtLink
                        >
                        <button
                          class="btn-alt opcion"
                          @click="
                            eliminarPedidos(
                              pedido.nPedido,
                              `${pedido.nombre} ${pedido.apellido}`
                            )
                          "
                        >
                          <i class="fa fa-trash" aria-hidden="true"></i>
                          <span>Borrar</span>
                        </button>
                      </div>
                    </transition>
                  </button>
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
import Swal from "sweetalert2";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();

const pedidos: any = ref([]);
const optActiva: any = ref(null);
const pedidosSeleccionados: any = ref([]);
const queryPedidos = ref("");

const pedidosErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);

//Pagination
const pedidosPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);

const emit = defineEmits(["changePage", "getPedidos"]);

function changePagePagel(page: number) {
  actualPage.value = page;
  getPedidos();
  emit("changePage", page);
}

// Obtener Pedidos
async function getPedidos() {
  let response: any = "";
  if (queryPedidos.value !== "") {
    response = await axios(
      `${config.public.apiBase}/pedidos/busqueda?pagina=${actualPage.value}&porPagina=${pedidosPerPage.value}`,
      {
        method: "POST",
        data: {
          busqueda: queryPedidos.value,
        },
      }
    );
  } else {
    response = await axios(
      `${config.public.apiBase}/pedidos?pagina=${actualPage.value}&porPagina=${pedidosPerPage.value}`,
      {
        method: "GET",
      }
    );
  }
  pedidosErrors.value.sucess = true;
  loading.value = false;
  pedidos.value = response.data.pedidos;
  totalPages.value = response.data.totalPages;
  emit("getPedidos");
}
getPedidos();

// Buscar Pedidos
const buscarPedidos = async function () {
  loading.value = true;
  const response: any = await axios(
    `${config.public.apiBase}/pedidos/busqueda?pagina=${actualPage.value}&porPagina=${pedidosPerPage.value}`,
    {
      method: "POST",
      data: {
        busqueda: queryPedidos.value,
      },
    }
  );
  pedidosErrors.value.sucess = true;
  pedidos.value = response.data.pedidos;
  totalPages.value = response.data.totalPages;
  loading.value = false;
};

//Seleccionar Todos
const selectAllBox = function (event: any) {
  if (
    pedidosSeleccionados.value.length < pedidos.value.length &&
    event.target.checked
  ) {
    pedidos.value.forEach((pedidos: any) => {
      pedidosSeleccionados.value.push(pedidos.nPedido);
    });
  } else {
    pedidosSeleccionados.value = [];
  }
};

// Eliminar un Pedidos
function eliminarPedidos(id: string, nombre: string) {
  Swal.fire({
    title: `Seguro que quieres borrar ${nombre}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(
        `${config.public.apiBase}/pedidos/id/${id}`,
        {
          method: "DELETE",
          body: {
            nombre,
          },
        }
      );

      if (response?.success === true) {
        getPedidos();
        Swal.fire(response.message, "", "success");
      } else {
        Swal.fire(
          "Error, algo ha salido mal, intente nuevamente!",
          "",
          "success"
        );
      }
    }
  });
}

// Eliminar Pedidos Seleccionadas
function eliminarPedidosSeleccionados() {
  Swal.fire({
    title: `Seguro que quieres borrar los pedidos seleccionadas?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(`${config.public.apiBase}/pedidos/`, {
        method: "DELETE",
        body: {
          pedidos: pedidosSeleccionados.value,
        },
      });

      if (response?.success === true) {
        pedidosSeleccionados.value = [];
        getPedidos();
        Swal.fire(response.message, "", "success");
      } else {
        Swal.fire(
          "Error, algo ha salido mal, intente nuevamente!",
          "",
          "success"
        );
      }
    }
  });
}

const showOptions = function (id: any) {
  if (optActiva.value === null || optActiva.value !== id) {
    optActiva.value = id;
  } else {
    optActiva.value = null;
  }
};

const totalPedido = (pedido: any) => {
  let total = 0;
  pedido.forEach((producto: any) => {
    total +=
      producto.precio_oferta !== undefined && producto.precio_oferta !== 0
        ? producto.precio_oferta * producto.cantidad
        : producto.precio_regular * producto.cantidad;
  });
  return total;
};
</script>

<style lang="scss" scoped>
.opciones-btn {
  position: relative;
  margin: 0 auto;

  .sub-items {
    position: absolute;
    display: none;
    top: 100%;
    left: 0;
  }

  &.mostrar {
    .sub-items {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0.5rem;
      background: white;
      box-shadow: 0 0 20px rgba($color: $primary, $alpha: 0.25);
      z-index: 10;
    }
  }
}
</style>
