<template>
  <div class="chart-container">
    <highchart :options="chartOptions" />
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  usuarios: {
    type: Array as () => Array<{ nombre: string; correo: string; total: number }>,
    default: () => [],
  },
});

const chartOptions = computed(() => {
  // Top 15 usuarios para que el gráfico sea legible
  const top = props.usuarios.slice(0, 15);
  const categories = top.map((u) => u.nombre);
  const data = top.map((u) => u.total);

  return {
    chart: { type: "bar", height: Math.max(320, top.length * 34 + 80) },
    title: { text: "Acciones por Usuario" },
    xAxis: { categories, title: { text: null } },
    yAxis: { min: 0, allowDecimals: false, title: { text: "Cantidad de acciones" } },
    legend: { enabled: false },
    tooltip: { pointFormat: "<b>{point.y}</b> acciones" },
    plotOptions: { bar: { color: "#4facfe", dataLabels: { enabled: true } } },
    series: [{ name: "Acciones", data }],
    credits: { enabled: false },
  };
});
</script>

<style scoped>
.chart-container {
  width: 100%;
  min-height: 380px;
}
</style>
