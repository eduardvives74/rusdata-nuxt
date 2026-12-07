<template>
  <div>
    <div class="panel-box mb-2">
      <div class="d-flex justify-between align-center">
        <h1>Ingreso de Stock</h1>
        <NuxtLink to="/panel/stock/crear-ingreso" class="btn">
          <i class="fa-solid fa-circle-plus"></i>
          <span>Nuevo Ingreso</span>
        </NuxtLink>
      </div>
    </div> 

    <div class="panel-box">
      <div class="d-flex">
        <div class="col-12">
          <!-- Search -->
          <div class="d-flex mb-2">
            <div class="col-6">
              <div class="input">
                <label for="busqueda">Buscar por proveedor, comprobante, producto, SKU o código</label>
                <input
                  type="text"
                  id="busqueda"
                  v-model="queryBusqueda"
                  placeholder="Buscar..."
                  @keyup.enter="buscar"
                />
              </div>
            </div>
            <div class="col-3 d-flex align-end gap-1 px-1">
              <button @click="buscar" class="btn">
                <i class="fa fa-search"></i> Buscar
              </button>
              <button v-if="queryBusqueda" @click="limpiarBusqueda" class="btn-alt">
                Limpiar
              </button>
            </div>
          </div>

          <!-- Table -->
          <table class="table-stock mt-2">
            <thead>
              <tr>
                <th class="numero">N° Ingreso</th>
                <th class="fecha">Fecha</th>
                <th class="proveedor">Proveedor</th>
                <th class="comprobante">Comprobante</th>
                <th class="items">Items</th>
                <th class="unidades">Unidades</th>
                <th class="total">Total Compra</th>
                <th class="ganancia">Ganancia Est.</th>
                <th class="estado">Estado</th>
                <th class="opciones">Opciones</th>
              </tr>
            </thead>
            <tbody v-if="loading">
              <tr>
                <td colspan="10" class="text-center">Cargando ingresos de stock...</td>
              </tr>
            </tbody>
            <tbody v-else-if="!loading && (!ingresos || ingresos.length === 0)">
              <tr>
                <td colspan="10" class="text-center">No hay ingresos de stock registrados.</td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr v-for="ingreso in ingresos" :key="ingreso._id">
                <td class="numero">{{ ingreso.numero_ingreso }}</td>
                <td class="fecha">{{ formatFecha(ingreso.fecha_ingreso) }}</td>
                <td class="proveedor">
                  <strong>{{ ingreso.proveedor?.nombre || '-' }}</strong>
                  <br />
                  <small>{{ ingreso.proveedor?.ruc || '' }}</small>
                </td>
                <td class="comprobante">
                  {{ ingreso.tipo_comprobante || '-' }}
                  <br />
                  <small>{{ ingreso.numero_comprobante || '' }}</small>
                </td>
                <td class="items text-center">{{ ingreso.total_items }}</td>
                <td class="unidades text-center">{{ ingreso.total_unidades }}</td>
                <td class="total">
                  {{ ingreso.moneda === 'PEN' ? 'S/' : '$' }}
                  {{ ingreso.total_compra?.toFixed(2) }}
                </td>
                <td class="ganancia">
                  {{ ingreso.moneda === 'PEN' ? 'S/' : '$' }}
                  {{ ingreso.ganancia_estimada?.toFixed(2) }}
                </td>
                <td class="estado">
                  <span
                    class="badge"
                    :class="{
                      'badge-success': ingreso.estado === 'COMPLETADO',
                      'badge-warning': ingreso.estado === 'PENDIENTE',
                      'badge-danger': ingreso.estado === 'ANULADO',
                    }"
                  >
                    {{ ingreso.estado }}
                  </span>
                </td>
                <td class="opciones">
                  <div class="opciones-container">
                    <NuxtLink
                      :to="`/panel/stock/${ingreso._id}`"
                      class="btn-alt opcion"
                    >
                      <i class="fa fa-eye" aria-hidden="true"></i>
                    </NuxtLink>
                    <button
                      class="btn btn-danger opcion"
                      @click="eliminarIngreso(ingreso._id, ingreso.numero_ingreso)"
                    >
                      <i class="fa fa-trash" aria-hidden="true"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="mt-2 mb-1">
            <Paginacion
              :actualPage="actualPage"
              :totalPages="totalPages"
              emit="changePage"
              @changePage="changePage"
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

const ingresos: any = ref([]);
const queryBusqueda = ref("");
const loading = ref(true);

// Pagination
const ingresosPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);

function changePage(page: number) {
  actualPage.value = page;
  getIngresos();
}

function formatFecha(fecha: string) {
  if (!fecha) return "-";
  const d = new Date(fecha);
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const anio = d.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

async function getIngresos() {
  loading.value = true;
  try {
    let response: any;

    if (queryBusqueda.value !== "") {
      response = await axios(
        `${config.public.apiBase}/stock/busqueda?pagina=${actualPage.value}&porPagina=${ingresosPerPage.value}`,
        {
          method: "POST",
          data: { busqueda: queryBusqueda.value },
        }
      );
    } else {
      response = await axios(
        `${config.public.apiBase}/stock?pagina=${actualPage.value}&porPagina=${ingresosPerPage.value}`,
        {
          method: "GET",
        }
      );
    }

    ingresos.value = response.data.ingresos || [];
    totalPages.value = response.data.totalPages || 1;
  } catch (err) {
    console.error(err);
    ingresos.value = [];
  }
  loading.value = false;
}

function buscar() {
  actualPage.value = 1;
  getIngresos();
}

function limpiarBusqueda() {
  queryBusqueda.value = "";
  actualPage.value = 1;
  getIngresos();
}

function eliminarIngreso(id: string, numero: number) {
  Swal.fire({
    title: `¿Seguro que quieres eliminar el ingreso #${numero}?`,
    text: "Se revertirán las cantidades del inventario.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const response: any = await $fetch(
          `${config.public.apiBase}/stock/id/${id}`,
          { method: "DELETE" }
        );

        if (response?.success === true) {
          getIngresos();
          Swal.fire("Eliminado", response.message, "success");
        } else {
          Swal.fire("Error", "Algo ha salido mal, intente nuevamente.", "error");
        }
      } catch (err) {
        Swal.fire("Error", "Algo ha salido mal, intente nuevamente.", "error");
      }
    }
  });
}

getIngresos();
</script>

<style lang="scss" scoped>
.table-stock {
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    padding: 0.5rem;
    border-bottom: 1px solid #e0e0e0;
    font-size: 14px;
  }

  thead th {
    font-weight: 700;
    text-align: left;
  }

  .numero { width: 8%; }
  .fecha { width: 10%; }
  .proveedor { width: 18%; }
  .comprobante { width: 12%; }
  .items { width: 6%; }
  .unidades { width: 8%; }
  .total { width: 12%; }
  .ganancia { width: 12%; }
  .estado { width: 8%; }
  .opciones { width: 10%; }
}

.badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  color: white;

  &-success {
    background-color: #28a745;
  }
  &-warning {
    background-color: #ffc107;
    color: #333;
  }
  &-danger {
    background-color: #dc3545;
  }
}

.opciones-container {
  display: flex;
  gap: 0.25rem;

  .opcion {
    padding: 0.4rem 0.6rem;
    font-size: 12px;
  }
}

.text-center {
  text-align: center;
}
</style>
