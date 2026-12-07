<template>
  <div>
    <div class="panel-box mb-2">
      <div class="d-flex justify-between align-center">
        <h1>Detalle Ingreso de Stock #{{ ingreso?.numero_ingreso }}</h1>
        <NuxtLink to="/panel/stock" class="btn-alt">
          <i class="fa fa-arrow-left"></i> Volver
        </NuxtLink>
      </div>
    </div>

    <Loading :visible="cargando" />

    <template v-if="!cargando && ingreso">
      <!-- INFORMACIÓN DEL PROVEEDOR -->
      <div class="panel-box mb-2">
        <div class="d-flex">
          <div class="col-12 mb-2">
            <h2>Información del Proveedor</h2>
          </div>
          <div class="col-4">
            <div class="info-field">
              <label>Nombre del Proveedor</label>
              <p>{{ ingreso.proveedor?.nombre || '-' }}</p>
            </div>
          </div>
          <div class="col-4">
            <div class="info-field">
              <label>RUC</label>
              <p>{{ ingreso.proveedor?.ruc || '-' }}</p>
            </div>
          </div>
          <div class="col-4">
            <div class="info-field">
              <label>Contacto</label>
              <p>{{ ingreso.proveedor?.contacto || '-' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- DATOS DEL COMPROBANTE -->
      <div class="panel-box mb-2">
        <div class="d-flex">
          <div class="col-12 mb-2">
            <h2>Datos del Comprobante</h2>
          </div>
          <div class="col-3">
            <div class="info-field">
              <label>Fecha de Ingreso</label>
              <p>{{ formatFecha(ingreso.fecha_ingreso) }}</p>
            </div>
          </div>
          <div class="col-3">
            <div class="info-field">
              <label>Tipo de Comprobante</label>
              <p>{{ ingreso.tipo_comprobante || '-' }}</p>
            </div>
          </div>
          <div class="col-3">
            <div class="info-field">
              <label>N° Comprobante</label>
              <p>{{ ingreso.numero_comprobante || '-' }}</p>
            </div>
          </div>
          <div class="col-3">
            <div class="info-field">
              <label>Moneda</label>
              <p>{{ ingreso.moneda === 'PEN' ? 'Soles (S/)' : 'Dólares ($)' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- IMÁGENES DEL DOCUMENTO -->
      <div v-if="ingreso.imagenesDocumento?.length" class="panel-box mb-2">
        <div class="d-flex">
          <div class="col-12 mb-2">
            <h2>Imágenes del Documento</h2>
          </div>
          <div class="col-12 d-flex gap-1">
            <a
              v-for="(url, index) in ingreso.imagenesDocumento"
              :key="index"
              :href="url"
              target="_blank"
              title="Ver imagen completa"
            >
              <img :src="url" alt="Documento de compra" class="doc-thumb" />
            </a>
          </div>
        </div>
      </div>

      <!-- RESUMEN -->
      <div class="panel-box mb-2">
        <div class="d-flex">
          <div class="col-12 mb-2">
            <h2>Resumen</h2>
          </div>
          <div class="col-3">
            <div class="stat-card">
              <span class="stat-label">Total Compra</span>
              <span class="stat-value">{{ simboloMoneda }}{{ ingreso.total_compra?.toFixed(2) }}</span>
            </div>
          </div>
          <div class="col-3">
            <div class="stat-card stat-success">
              <span class="stat-label">Ganancia Estimada</span>
              <span class="stat-value">{{ simboloMoneda }}{{ ingreso.ganancia_estimada?.toFixed(2) }}</span>
            </div>
          </div>
          <div class="col-3">
            <div class="stat-card">
              <span class="stat-label">Total Items</span>
              <span class="stat-value">{{ ingreso.total_items }}</span>
            </div>
          </div>
          <div class="col-3">
            <div class="stat-card">
              <span class="stat-label">Total Unidades</span>
              <span class="stat-value">{{ ingreso.total_unidades }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- PRODUCTOS -->
      <div class="panel-box mb-2">
        <div class="d-flex">
          <div class="col-12 mb-2">
            <h2>Productos Ingresados</h2>
          </div>
          <div class="col-12">
            <table class="tabla-productos">
              <thead>
                <tr>
                  <th></th>
                  <th>Producto</th>
                  <th>SKU</th>
                  <th>Cantidad</th>
                  <th>Precio Compra</th>
                  <th>Precio Venta</th>
                  <th>Ganancia Unit.</th>
                  <th>Subtotal Compra</th>
                  <th>Ganancia Total</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in ingreso.items" :key="index">
                  <td>
                    <img
                      v-if="item.imagenPrincipal"
                      :src="typeof item.imagenPrincipal === 'object' ? item.imagenPrincipal.url : item.imagenPrincipal"
                      :alt="item.nombre"
                      class="item-img"
                    />
                  </td>
                  <td>
                    <strong>{{ item.nombre }}</strong>
                    <br />
                    <small>{{ item.codigo_interno || '' }}</small>
                  </td>
                  <td>
                    {{ item.sku || '-' }}
                    <br />
                    <small>{{ item.sku_compatibilidad || '' }}</small>
                  </td>
                  <td class="text-center">{{ item.cantidad }}</td>
                  <td class="text-right">{{ simboloMoneda }}{{ item.precio_compra?.toFixed(2) }}</td>
                  <td class="text-right">{{ simboloMoneda }}{{ item.precio_venta?.toFixed(2) }}</td>
                  <td class="text-right">
                    <span :class="item.ganancia_unitaria >= 0 ? 'text-success' : 'text-danger'">
                      {{ simboloMoneda }}{{ item.ganancia_unitaria?.toFixed(2) }}
                    </span>
                  </td>
                  <td class="text-right">{{ simboloMoneda }}{{ item.subtotal_compra?.toFixed(2) }}</td>
                  <td class="text-right">
                    <span :class="item.ganancia_total >= 0 ? 'text-success' : 'text-danger'">
                      {{ simboloMoneda }}{{ item.ganancia_total?.toFixed(2) }}
                    </span>
                  </td>
                  <td>{{ item.notas || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- OBSERVACIONES -->
      <div v-if="ingreso.observaciones" class="panel-box mb-2">
        <div class="d-flex">
          <div class="col-12 mb-2">
            <h2>Observaciones</h2>
          </div>
          <div class="col-12">
            <p>{{ ingreso.observaciones }}</p>
          </div>
        </div>
      </div>

      <!-- ESTADO -->
      <div class="panel-box">
        <div class="d-flex justify-between align-center">
          <div>
            <span class="badge" :class="{
              'badge-success': ingreso.estado === 'COMPLETADO',
              'badge-warning': ingreso.estado === 'PENDIENTE',
              'badge-danger': ingreso.estado === 'ANULADO',
            }">
              {{ ingreso.estado }}
            </span>
            <small class="ml-1" v-if="ingreso.createdAt">
              Creado: {{ formatFecha(ingreso.createdAt) }}
            </small>
          </div>
          <button
            class="btn btn-danger"
            @click="eliminarIngreso"
          >
            <i class="fa fa-trash"></i> Eliminar Ingreso
          </button>
        </div>
      </div>
    </template>

    <div v-else-if="!cargando && !ingreso" class="panel-box">
      <p class="text-center">Ingreso de stock no encontrado.</p>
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
const route = useRoute();
const router = useRouter();

const cargando = ref(true);
const ingreso = ref<any>(null);

const simboloMoneda = computed(() => {
  if (!ingreso.value) return "$";
  return ingreso.value.moneda === "PEN" ? "S/" : "$";
});

function formatFecha(fecha: string) {
  if (!fecha) return "-";
  const d = new Date(fecha);
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const anio = d.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

async function getIngreso() {
  cargando.value = true;
  try {
    const response: any = await axios(
      `${config.public.apiBase}/stock/id/${route.params.id}`,
      { method: "GET" }
    );
    ingreso.value = response.data;
  } catch (err) {
    console.error(err);
    ingreso.value = null;
  }
  cargando.value = false;
}

function eliminarIngreso() {
  Swal.fire({
    title: `¿Seguro que quieres eliminar este ingreso?`,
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
          `${config.public.apiBase}/stock/id/${route.params.id}`,
          { method: "DELETE" }
        );

        if (response?.success === true) {
          Swal.fire("Eliminado", response.message, "success").then(() => {
            router.push("/panel/stock");
          });
        } else {
          Swal.fire("Error", "Algo ha salido mal.", "error");
        }
      } catch (err) {
        Swal.fire("Error", "Algo ha salido mal.", "error");
      }
    }
  });
}

getIngreso();
</script>

<style lang="scss" scoped>
.info-field {
  margin-bottom: 1rem;

  label {
    font-weight: 700;
    font-size: 13px;
    color: #666;
    display: block;
    margin-bottom: 0.25rem;
  }

  p {
    font-size: 15px;
    margin: 0;
  }
}

.stat-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
  border-left: 4px solid $primary;

  .stat-label {
    display: block;
    font-size: 12px;
    color: #666;
    margin-bottom: 0.5rem;
    text-transform: uppercase;
    font-weight: 700;
  }

  .stat-value {
    display: block;
    font-size: 24px;
    font-weight: 700;
    color: #333;
  }

  &.stat-success {
    border-left-color: #28a745;

    .stat-value {
      color: #28a745;
    }
  }
}

.tabla-productos {
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    padding: 0.5rem;
    border-bottom: 1px solid #e0e0e0;
    font-size: 13px;
    vertical-align: middle;
  }

  thead th {
    font-weight: 700;
    text-align: left;
    white-space: nowrap;
  }
}

.item-img {
  width: 50px;
  height: 50px;
  object-fit: contain;
}

.doc-thumb {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.text-right {
  text-align: right;
}

.text-center {
  text-align: center;
}

.text-success {
  color: #28a745;
}

.text-danger {
  color: #dc3545;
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

.ml-1 {
  margin-left: 0.5rem;
}
</style>
