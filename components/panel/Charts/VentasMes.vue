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
  const ventasPorMes: any = {};
  
  props.pedidos.forEach((pedido: any) => {
    const fecha = new Date(pedido.createdAt);
    const mes = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' });
    
    const total = pedido.productos?.reduce((sum: number, prod: any) => {
      return sum + (prod.precio_unitario || prod.precio_regular || 0) * (prod.cantidad || 1);
    }, 0) || 0;
    
    if (!ventasPorMes[mes]) {
      ventasPorMes[mes] = 0;
    }
    ventasPorMes[mes] += total;
  });

  props.cotizaciones.forEach((cotizacion: any) => {
    const tipoDoc = cotizacion.documentosCondiciones?.documento;
    
    if (tipoDoc === 'FACTURA' || tipoDoc === 'BOLETA ELECTRONICA') {
      const fecha = new Date(cotizacion.createdAt);
      const mes = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' });
      const moneda = cotizacion.monedaCotizacion?.value || 'S';
      const tasaCambio = cotizacion.tasaCambio || 3.38;
      
      let total = cotizacion.montoTotal || 0;
      total = convertirASoles(total, moneda, tasaCambio);
      
      if (!ventasPorMes[mes]) {
        ventasPorMes[mes] = 0;
      }
      ventasPorMes[mes] += total;
    }
  });

  const sortedData = Object.entries(ventasPorMes).sort((a: any, b: any) => {
    return new Date(a[0]).getTime() - new Date(b[0]).getTime();
  });

  const categories = sortedData.map(([mes]) => mes);
  const data = sortedData.map(([, total]) => total);

  return {
    chart: {
      type: 'area'
    },
    title: {
      text: 'Ventas por Mes (en Soles)'
    },
    subtitle: {
      text: 'Solo incluye Facturas y Boletas Electrónicas'
    },
    xAxis: {
      categories,
      title: {
        text: 'Mes'
      }
    },
    yAxis: {
      title: {
        text: 'Monto Total (S/)'
      }
    },
    tooltip: {
      pointFormat: 'Ventas: <b>S/ {point.y:,.2f}</b>'
    },
    plotOptions: {
      area: {
        marker: {
          enabled: false,
          symbol: 'circle',
          radius: 2,
          states: {
            hover: {
              enabled: true
            }
          }
        }
      }
    },
    series: [{
      name: 'Ventas',
      data,
      color: '#10b981',
      fillOpacity: 0.3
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