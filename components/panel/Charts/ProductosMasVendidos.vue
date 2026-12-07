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

const chartOptions = computed(() => {
  const productosCount: any = {};
  
  props.pedidos.forEach((pedido: any) => {
    pedido.productos?.forEach((producto: any) => {
      const nombre = producto.nombre || 'Sin nombre';
      const cantidad = producto.cantidad || 1;
      
      if (!productosCount[nombre]) {
        productosCount[nombre] = 0;
      }
      productosCount[nombre] += cantidad;
    });
  });

  props.cotizaciones.forEach((cotizacion: any) => {
    const tipoDoc = cotizacion.documentosCondiciones?.documento;
    
    if (tipoDoc === 'FACTURA' || tipoDoc === 'BOLETA ELECTRONICA') {
      cotizacion.productosCotizacion?.forEach((producto: any) => {
        const nombre = producto.nombre || 'Sin nombre';
        const cantidad = producto.cantidad || 1;
        
        if (!productosCount[nombre]) {
          productosCount[nombre] = 0;
        }
        productosCount[nombre] += cantidad;
      });
    }
  });

  const sortedProducts = Object.entries(productosCount)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 10);

  const categories = sortedProducts.map(([name]) => {
    return name.length > 50 ? name.substring(0, 50) + '...' : name;
  });
  const data = sortedProducts.map(([, count]) => count);

  return {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Top 10 Productos Más Vendidos'
    },
    subtitle: {
      text: 'Solo incluye Facturas y Boletas Electrónicas'
    },
    xAxis: {
      categories,
      title: {
        text: null
      }
    },
    yAxis: {
      min: 0,
      title: {
        text: 'Cantidad Vendida',
        align: 'high'
      },
      labels: {
        overflow: 'justify'
      }
    },
    tooltip: {
      valueSuffix: ' unidades'
    },
    plotOptions: {
      bar: {
        dataLabels: {
          enabled: true
        }
      }
    },
    series: [{
      name: 'Cantidad',
      data,
      color: '#0ea5e9'
    }]
  };
});
</script>

<style scoped>
.chart-container {
  width: 100%;
  min-height: 500px;
}
</style>