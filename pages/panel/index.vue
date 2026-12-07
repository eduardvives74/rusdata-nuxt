<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Dashboard</h1>
    </div>

    <div class="panel-box mb-2">
      <div class="d-flex row gap-2">
        <div class="col-2">
          <div class="stat-card">
            <div class="stat-icon pedidos">
              <i class="fas fa-shopping-cart"></i>
            </div>
            <div class="stat-content">
              <h3>{{ totalPedidos }}</h3>
              <p>Total Pedidos</p>
            </div>
          </div>
        </div>
        <div class="col-2">
          <div class="stat-card">
            <div class="stat-icon cotizaciones">
              <i class="fas fa-file-invoice"></i>
            </div>
            <div class="stat-content">
              <h3>{{ totalCotizaciones }}</h3>
              <p>Total Documentos</p>
            </div>
          </div>
        </div>
        <div class="col-2">
          <div class="stat-card">
            <div class="stat-icon facturas">
              <i class="fas fa-file-invoice-dollar"></i>
            </div>
            <div class="stat-content">
              <h3>{{ totalFacturas }}</h3>
              <p>Facturas</p>
            </div>
          </div>
        </div>
        <div class="col-2">
          <div class="stat-card">
            <div class="stat-icon boletas">
              <i class="fas fa-receipt"></i>
            </div>
            <div class="stat-content">
              <h3>{{ totalBoletas }}</h3>
              <p>Boletas</p>
            </div>
          </div>
        </div>
        <div class="col-2">
          <div class="stat-card">
            <div class="stat-icon productos">
              <i class="fas fa-box"></i>
            </div>
            <div class="stat-content">
              <h3>{{ totalProductosVendidos }}</h3>
              <p>Productos Vendidos</p>
            </div>
          </div>
        </div>
        <div class="col-4">
          <div class="stat-card">
            <div class="stat-icon ventas">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="stat-content">
              <h3>S/ {{ totalVentas.toFixed(2) }}</h3>
              <p>Total Ventas</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="panel-box mb-2">
      <div class="d-flex row">
        <div class="col-6">
          <PanelChartsPedidosEstado :pedidos="pedidos" />
        </div>
        <div class="col-6">
          <PanelChartsTiposDocumento :cotizaciones="cotizaciones" />
        </div>
      </div>
    </div>

    <div class="panel-box mb-2">
      <div class="d-flex row">
        <div class="col-12">
          <PanelChartsCotizacionesMes :cotizaciones="cotizaciones" />
        </div>
      </div>
    </div>

    <div class="panel-box mb-2">
      <div class="d-flex row">
        <div class="col-12">
          <PanelChartsVentasMes
            :pedidos="pedidos"
            :cotizaciones="cotizaciones"
          />
        </div>
      </div>
    </div>

    <div class="panel-box mb-2">
      <div class="d-flex row">
        <div class="col-12">
          <PanelChartsFacturacionTotal
            :pedidos="pedidos"
            :cotizaciones="cotizaciones"
          />
        </div>
      </div>
    </div>

    <div class="panel-box mb-2">
      <div class="d-flex row">
        <div class="col-12">
          <PanelChartsProductosMasVendidos
            :pedidos="pedidos"
            :cotizaciones="cotizaciones"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();
const pedidos = ref([]);
const cotizaciones = ref([]);

const totalPedidos = computed(() => pedidos.value.length);
const totalCotizaciones = computed(() => cotizaciones.value.length);

const totalFacturas = computed(() => {
  return cotizaciones.value.filter(
    (cot: any) => cot.documentosCondiciones?.documento === "FACTURA"
  ).length;
});

const totalBoletas = computed(() => {
  return cotizaciones.value.filter(
    (cot: any) => cot.documentosCondiciones?.documento === "BOLETA ELECTRONICA"
  ).length;
});

const convertirASoles = (
  monto: number,
  moneda: string,
  tasaCambio: number = 3.38
) => {
  if (moneda === "$" || moneda === "USD $") {
    return monto * tasaCambio;
  }
  return monto;
};

const totalVentas = computed(() => {
  let total = 0;

  pedidos.value.forEach((pedido: any) => {
    const totalPedido =
      pedido.productos?.reduce((sum: number, prod: any) => {
        return (
          sum +
          (prod.precio_unitario || prod.precio_regular || 0) *
            (prod.cantidad || 1)
        );
      }, 0) || 0;
    total += totalPedido;
  });

  cotizaciones.value.forEach((cotizacion: any) => {
    const tipoDoc = cotizacion.documentosCondiciones?.documento;
    if (tipoDoc === "FACTURA" || tipoDoc === "BOLETA ELECTRONICA") {
      const moneda = cotizacion.monedaCotizacion?.value || "S";
      const tasaCambio = cotizacion.tasaCambio || 3.38;
      const monto = cotizacion.montoTotal || 0;
      total += convertirASoles(monto, moneda, tasaCambio);
    }
  });

  return total;
});

const totalProductosVendidos = computed(() => {
  let total = 0;

  pedidos.value.forEach((pedido: any) => {
    const cantidad =
      pedido.productos?.reduce((pSum: number, prod: any) => {
        return pSum + (prod.cantidad || 1);
      }, 0) || 0;
    total += cantidad;
  });

  cotizaciones.value.forEach((cotizacion: any) => {
    const tipoDoc = cotizacion.documentosCondiciones?.documento;
    if (tipoDoc === "FACTURA" || tipoDoc === "BOLETA ELECTRONICA") {
      const cantidad =
        cotizacion.productosCotizacion?.reduce((pSum: number, prod: any) => {
          return pSum + (prod.cantidad || 1);
        }, 0) || 0;
      total += cantidad;
    }
  });

  return total;
});

const getPedidos = async () => {
  try {
    const response = await axios.get(
      `${config.public.apiBase}/graficas/pedidos`
    );
    pedidos.value = response.data.pedidos || [];
  } catch (error) {
    console.error("Error al obtener pedidos:", error);
  }
};

const getCotizaciones = async () => {
  try {
    const response = await axios.get(
      `${config.public.apiBase}/graficas/cotizaciones`
    );
    cotizaciones.value = response.data.cotizaciones || [];
  } catch (error) {
    console.error("Error al obtener cotizaciones:", error);
  }
};

onMounted(() => {
  getPedidos();
  getCotizaciones();
});
</script>

<style lang="scss" scoped>
.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 24px;
  color: white;

  &.pedidos {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  &.cotizaciones {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  }

  &.facturas {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  }

  &.boletas {
    background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  }

  &.productos {
    background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  }

  &.ventas {
    background: linear-gradient(135deg, #30cfd0 0%, #330867 100%);
  }
}

.stat-content {
  h3 {
    margin: 0;
    font-size: 28px;
    font-weight: bold;
    color: #333;
  }

  p {
    margin: 5px 0 0 0;
    font-size: 14px;
    color: #666;
  }
}
</style>
