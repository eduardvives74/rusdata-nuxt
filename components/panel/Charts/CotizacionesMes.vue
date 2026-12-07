<template>
  <div class="chart-container">
    <highchart :options="chartOptions" />
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  cotizaciones: {
    type: Array,
    default: () => []
  }
});

const chartOptions = computed(() => {
  const cotizacionesPorMes: any = {};
  const tiposDocumento = [
    "PROFORMA",
    "FACTURA",
    "BOLETA ELECTRONICA",
    "GUIA DE REMISION ELECTRONICA",
    "NOTA DE VENTA",
    "ORDEN DE COMPRA"
  ];
  
  props.cotizaciones.forEach((cotizacion: any) => {
    const fecha = new Date(cotizacion.createdAt);
    const mes = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' });
    const tipoDoc = cotizacion.documentosCondiciones?.documento || 'SIN TIPO';
    
    if (!cotizacionesPorMes[mes]) {
      cotizacionesPorMes[mes] = {};
      tiposDocumento.forEach(tipo => {
        cotizacionesPorMes[mes][tipo] = 0;
      });
    }
    
    if (tiposDocumento.includes(tipoDoc)) {
      cotizacionesPorMes[mes][tipoDoc]++;
    }
  });

  const sortedData = Object.entries(cotizacionesPorMes).sort((a: any, b: any) => {
    return new Date(a[0]).getTime() - new Date(b[0]).getTime();
  });

  const categories = sortedData.map(([mes]) => mes);
  
  const series = tiposDocumento.map(tipo => ({
    name: tipo,
    data: sortedData.map(([, values]: any) => values[tipo] || 0)
  }));

  return {
    chart: {
      type: 'column'
    },
    title: {
      text: 'Documentos por Mes'
    },
    xAxis: {
      categories,
      crosshair: true
    },
    yAxis: {
      min: 0,
      title: {
        text: 'Cantidad de Documentos'
      }
    },
    tooltip: {
      headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
      pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
        '<td style="padding:0"><b>{point.y}</b></td></tr>',
      footerFormat: '</table>',
      shared: true,
      useHTML: true
    },
    plotOptions: {
      column: {
        stacking: 'normal',
        dataLabels: {
          enabled: false
        }
      }
    },
    series
  };
});
</script>

<style scoped>
.chart-container {
  width: 100%;
  min-height: 400px;
}
</style>