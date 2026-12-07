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
  const tiposCount: any = {};
  
  props.cotizaciones.forEach((cotizacion: any) => {
    const tipo = cotizacion.documentosCondiciones?.documento || 'SIN TIPO';
    tiposCount[tipo] = (tiposCount[tipo] || 0) + 1;
  });

  const data = Object.entries(tiposCount).map(([name, value]) => ({
    name,
    y: value
  }));

  return {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Distribución de Tipos de Documentos'
    },
    tooltip: {
      pointFormat: '{series.name}: <b>{point.y}</b> ({point.percentage:.1f}%)'
    },
    accessibility: {
      point: {
        valueSuffix: '%'
      }
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: 'pointer',
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.y}'
        }
      }
    },
    series: [{
      name: 'Documentos',
      colorByPoint: true,
      data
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