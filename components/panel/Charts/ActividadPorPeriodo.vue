<template>
  <div class="chart-container">
    <highchart :options="chartOptions" />
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  serie: {
    type: Array as () => Array<{ periodo: string; total: number }>,
    default: () => [],
  },
  granularidad: {
    type: String,
    default: "dia",
  },
});

const chartOptions = computed(() => {
  const categories = props.serie.map((s) => s.periodo);
  const data = props.serie.map((s) => s.total);

  return {
    chart: { type: "column" },
    title: { text: props.granularidad === "mes" ? "Actividad por Mes" : "Actividad por Día" },
    xAxis: { categories, crosshair: true },
    yAxis: { min: 0, allowDecimals: false, title: { text: "Cantidad de acciones" } },
    legend: { enabled: false },
    tooltip: { pointFormat: "<b>{point.y}</b> acciones" },
    plotOptions: { column: { color: "#833ABE", dataLabels: { enabled: true } } },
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
