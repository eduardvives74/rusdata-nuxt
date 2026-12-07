<template>
  <div class="chart-container">
    <highchart :options="chartOptions" />
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  pedidos: {
    type: Array,
    default: () => []
  },
  cotizaciones: {
    type: Array,
    default: () => []
  }
});

const convertirASoles = (monto: number, moneda: string, tasaCambio: number = 3.38) => {
  if (moneda === '$' || moneda === 'USD $') {
    return monto * tasaCambio;
  }
  return monto;
};

const chartOptions = computed(() => {
  const facturacionPorMes: any = {};
  
  props.pedidos.forEach((pedido: any) => {
    const fecha = new Date(pedido.createdAt);
    const mes = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' });
    
    const total = pedido.productos?.reduce((sum: number, prod: any) => {
      return sum + (prod.precio_unitario || prod.precio_regular || 0) * (prod.cantidad || 1);
    }, 0) || 0;
    
    if (!facturacionPorMes[mes]) {
      facturacionPorMes[mes] = { pedidos: 0, facturas: 0, boletas: 0, proformas: 0, otros: 0 };
    }
    facturacionPorMes[mes].pedidos += total;
  });

  props.cotizaciones.forEach((cotizacion: any) => {
    const fecha = new Date(cotizacion.createdAt);
    const mes = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' });
    const tipoDoc = cotizacion.documentosCondiciones?.documento || 'OTROS';
    const moneda = cotizacion.monedaCotizacion?.value || 'S';
    const tasaCambio = cotizacion.tasaCambio || 3.38;
    
    let total = cotizacion.montoTotal || 0;
    total = convertirASoles(total, moneda, tasaCambio);
    
    if (!facturacionPorMes[mes]) {
      facturacionPorMes[mes] = { pedidos: 0, facturas: 0, boletas: 0, proformas: 0, otros: 0 };
    }
    
    if (tipoDoc === 'FACTURA') {
      facturacionPorMes[mes].facturas += total;
    } else if (tipoDoc === 'BOLETA ELECTRONICA') {
      facturacionPorMes[mes].boletas += total;
    } else if (tipoDoc === 'PROFORMA') {
      facturacionPorMes[mes].proformas += total;
    } else {
      facturacionPorMes[mes].otros += total;
    }
  });

  const sortedData = Object.entries(facturacionPorMes).sort((a: any, b: any) => {
    return new Date(a[0]).getTime() - new Date(b[0]).getTime();
  });

  const categories = sortedData.map(([mes]) => mes);
  const dataPedidos = sortedData.map(([, values]: any) => values.pedidos);
  const dataFacturas = sortedData.map(([, values]: any) => values.facturas);
  const dataBoletas = sortedData.map(([, values]: any) => values.boletas);
  const dataProformas = sortedData.map(([, values]: any) => values.proformas);
  const dataOtros = sortedData.map(([, values]: any) => values.otros);

  return {
    chart: {
      type: 'line'
    },
    title: {
      text: 'Facturación por Tipo de Documento (en Soles)'
    },
    xAxis: {
      categories
    },
    yAxis: {
      title: {
        text: 'Monto (S/)'
      }
    },
    tooltip: {
      shared: true,
      valuePrefix: 'S/ ',
      valueDecimals: 2
    },
    plotOptions: {
      line: {
        dataLabels: {
          enabled: false
        },
        enableMouseTracking: true
      }
    },
    series: [{
      name: 'Pedidos',
      data: dataPedidos,
      color: '#10b981'
    }, {
      name: 'Facturas',
      data: dataFacturas,
      color: '#3b82f6'
    }, {
      name: 'Boletas',
      data: dataBoletas,
      color: '#8b5cf6'
    }, {
      name: 'Proformas',
      data: dataProformas,
      color: '#f59e0b'
    }, {
      name: 'Otros',
      data: dataOtros,
      color: '#6b7280'
    }]
  };
});
</script>

<style scoped>
.chart-container {
  width: 100%;
  min-height: 400px;
}
</style>