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
  }
});

const chartOptions = computed(() => {
  const estadosCount = props.pedidos.reduce((acc: any, pedido: any) => {
    const estado = pedido.estadoPedido || 'Sin Estado';
    acc[estado] = (acc[estado] || 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(estadosCount).map(([name, value]) => ({
    name,
    y: value
  }));

  return {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Pedidos por Estado'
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
      name: 'Pedidos',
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