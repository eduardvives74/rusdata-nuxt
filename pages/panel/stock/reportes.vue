<template>
  <div>
    <div class="panel-box mb-2">
      <div class="d-flex justify-between align-center">
        <h1>Reportes de Stock</h1>
        <div class="d-flex gap-1 align-center">
          <label>Periodo:</label>
          <select v-model="periodo" @change="getReportes" class="select-periodo">
            <option value="semana">Última Semana</option>
            <option value="mes">Este Mes</option>
            <option value="trimestre">Último Trimestre</option>
            <option value="anio">Este Año</option>
            <option value="todo">Todo</option>
          </select>
        </div>
      </div>
    </div>

    <Loading :visible="cargando" />

    <template v-if="!cargando && reportes">
      <!-- RESUMEN GENERAL -->
      <div class="d-flex mb-2">
        <div class="col-3">
          <div class="panel-box stat-card">
            <span class="stat-icon"><i class="fa fa-dollar-sign"></i></span>
            <span class="stat-label">Total Invertido</span>
            <span class="stat-value">${{ reportes.resumen.total_invertido?.toFixed(2) }}</span>
          </div>
        </div>
        <div class="col-3">
          <div class="panel-box stat-card stat-success">
            <span class="stat-icon"><i class="fa fa-chart-line"></i></span>
            <span class="stat-label">Ganancia Estimada</span>
            <span class="stat-value">${{ reportes.resumen.ganancia_estimada_total?.toFixed(2) }}</span>
          </div>
        </div>
        <div class="col-3">
          <div class="panel-box stat-card stat-info">
            <span class="stat-icon"><i class="fa fa-clipboard-list"></i></span>
            <span class="stat-label">Total Ingresos</span>
            <span class="stat-value">{{ reportes.resumen.total_ingresos }}</span>
          </div>
        </div>
        <div class="col-3">
          <div class="panel-box stat-card stat-warning">
            <span class="stat-icon"><i class="fa fa-boxes-stacked"></i></span>
            <span class="stat-label">Unidades Ingresadas</span>
            <span class="stat-value">{{ reportes.resumen.total_unidades_ingresadas }}</span>
          </div>
        </div>
      </div>

      <!-- ROI ESTIMADO -->
      <div class="d-flex mb-2" v-if="reportes.resumen.total_invertido > 0">
        <div class="col-12">
          <div class="panel-box">
            <h2 class="mb-1">ROI Estimado</h2>
            <div class="roi-bar">
              <div
                class="roi-fill"
                :style="{ width: Math.min(roiPorcentaje, 100) + '%' }"
                :class="{ 'roi-positive': roiPorcentaje > 0, 'roi-negative': roiPorcentaje <= 0 }"
              >
                {{ roiPorcentaje.toFixed(1) }}%
              </div>
            </div>
            <p class="mt-1">
              Por cada $1 invertido, se estima una ganancia de
              <strong>${{ (reportes.resumen.ganancia_estimada_total / reportes.resumen.total_invertido).toFixed(2) }}</strong>
            </p>
          </div>
        </div>
      </div>

      <!-- TOP PRODUCTOS -->
      <div class="d-flex mb-2">
        <div class="col-6">
          <div class="panel-box">
            <h2 class="mb-2">Top Productos por Cantidad</h2>
            <table class="table-report">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>SKU</th>
                  <th>Cantidad</th>
                  <th>Invertido</th>
                  <th>Ganancia Est.</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="prod in reportes.topProductos" :key="prod._id">
                  <td>{{ prod.nombre }}</td>
                  <td>{{ prod.sku || '-' }}</td>
                  <td class="text-center">{{ prod.total_cantidad }}</td>
                  <td class="text-right">${{ prod.total_invertido?.toFixed(2) }}</td>
                  <td class="text-right">
                    <span :class="prod.ganancia_estimada >= 0 ? 'text-success' : 'text-danger'">
                      ${{ prod.ganancia_estimada?.toFixed(2) }}
                    </span>
                  </td>
                </tr>
                <tr v-if="!reportes.topProductos || reportes.topProductos.length === 0">
                  <td colspan="5" class="text-center">Sin datos</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="col-6">
          <div class="panel-box">
            <h2 class="mb-2">Mejor Margen de Ganancia</h2>
            <table class="table-report">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>P. Compra Prom.</th>
                  <th>P. Venta Prom.</th>
                  <th>Margen %</th>
                  <th>Ganancia Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="prod in reportes.mejorMargen" :key="prod._id">
                  <td>{{ prod.nombre }}</td>
                  <td class="text-right">${{ prod.precio_compra_promedio?.toFixed(2) }}</td>
                  <td class="text-right">${{ prod.precio_venta_promedio?.toFixed(2) }}</td>
                  <td class="text-center">
                    <span :class="prod.margen_porcentaje >= 0 ? 'text-success' : 'text-danger'">
                      {{ prod.margen_porcentaje?.toFixed(1) }}%
                    </span>
                  </td>
                  <td class="text-right">
                    <span :class="prod.ganancia_total >= 0 ? 'text-success' : 'text-danger'">
                      ${{ prod.ganancia_total?.toFixed(2) }}
                    </span>
                  </td>
                </tr>
                <tr v-if="!reportes.mejorMargen || reportes.mejorMargen.length === 0">
                  <td colspan="5" class="text-center">Sin datos</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- PROVEEDORES Y TENDENCIA -->
      <div class="d-flex mb-2">
        <div class="col-6">
          <div class="panel-box">
            <h2 class="mb-2">Top Proveedores</h2>
            <table class="table-report">
              <thead>
                <tr>
                  <th>Proveedor</th>
                  <th>RUC</th>
                  <th>Compras</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="prov in reportes.topProveedores" :key="prov._id">
                  <td>{{ prov.nombre || '-' }}</td>
                  <td>{{ prov.ruc || '-' }}</td>
                  <td class="text-center">{{ prov.cantidad_ingresos }}</td>
                  <td class="text-right">${{ prov.total_compras?.toFixed(2) }}</td>
                </tr>
                <tr v-if="!reportes.topProveedores || reportes.topProveedores.length === 0">
                  <td colspan="4" class="text-center">Sin datos</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="col-6">
          <div class="panel-box">
            <h2 class="mb-2">Tendencia Mensual ({{ new Date().getFullYear() }})</h2>
            <table class="table-report">
              <thead>
                <tr>
                  <th>Mes</th>
                  <th>Ingresos</th>
                  <th>Unidades</th>
                  <th>Inversión</th>
                  <th>Ganancia Est.</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="mes in reportes.tendenciaMensual" :key="`${mes._id.anio}-${mes._id.mes}`">
                  <td>{{ nombreMes(mes._id.mes) }} {{ mes._id.anio }}</td>
                  <td class="text-center">{{ mes.total_ingresos }}</td>
                  <td class="text-center">{{ mes.total_unidades }}</td>
                  <td class="text-right">${{ mes.total_compra?.toFixed(2) }}</td>
                  <td class="text-right">
                    <span :class="mes.ganancia_estimada >= 0 ? 'text-success' : 'text-danger'">
                      ${{ mes.ganancia_estimada?.toFixed(2) }}
                    </span>
                  </td>
                </tr>
                <tr v-if="!reportes.tendenciaMensual || reportes.tendenciaMensual.length === 0">
                  <td colspan="5" class="text-center">Sin datos</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();

const cargando = ref(true);
const periodo = ref("mes");
const reportes = ref<any>(null);

const meses = [
  "", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

function nombreMes(num: number) {
  return meses[num] || "";
}

const roiPorcentaje = computed(() => {
  if (!reportes.value?.resumen?.total_invertido || reportes.value.resumen.total_invertido === 0) return 0;
  return (reportes.value.resumen.ganancia_estimada_total / reportes.value.resumen.total_invertido) * 100;
});

async function getReportes() {
  cargando.value = true;
  try {
    const response: any = await axios(
      `${config.public.apiBase}/stock/reportes?periodo=${periodo.value}`,
      { method: "GET" }
    );
    reportes.value = response.data;
  } catch (err) {
    console.error(err);
    reportes.value = null;
  }
  cargando.value = false;
}

getReportes();
</script>

<style lang="scss" scoped>
.stat-card {
  text-align: center;
  padding: 1.5rem 1rem;
  position: relative;

  .stat-icon {
    display: block;
    font-size: 24px;
    color: $primary;
    margin-bottom: 0.5rem;
  }

  .stat-label {
    display: block;
    font-size: 12px;
    color: #666;
    text-transform: uppercase;
    font-weight: 700;
    margin-bottom: 0.5rem;
  }

  .stat-value {
    display: block;
    font-size: 28px;
    font-weight: 700;
    color: #333;
  }

  &.stat-success {
    border-left: 4px solid #28a745;
    .stat-icon { color: #28a745; }
    .stat-value { color: #28a745; }
  }

  &.stat-info {
    border-left: 4px solid #17a2b8;
    .stat-icon { color: #17a2b8; }
  }

  &.stat-warning {
    border-left: 4px solid #ffc107;
    .stat-icon { color: #ffc107; }
  }
}

.select-periodo {
  width: auto;
  padding: 0.5rem 1rem;
}

.table-report {
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    padding: 0.4rem 0.5rem;
    border-bottom: 1px solid #e0e0e0;
    font-size: 13px;
  }

  thead th {
    background-color: $primary;
    color: #fff;
    font-weight: 700;
    text-align: left;
    white-space: nowrap;
  }
}

.text-right {
  text-align: right;
}

.text-center {
  text-align: center;
}

.text-success {
  color: #28a745;
  font-weight: 700;
}

.text-danger {
  color: #dc3545;
  font-weight: 700;
}

.roi-bar {
  width: 100%;
  height: 30px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.roi-fill {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 14px;
  transition: width 0.5s ease;
  min-width: 60px;

  &.roi-positive {
    background-color: #28a745;
  }

  &.roi-negative {
    background-color: #dc3545;
  }
}

.gap-1 {
  gap: 0.5rem;
}
</style>
