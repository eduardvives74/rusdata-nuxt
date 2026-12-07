<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Configuracion de la Tienda</h1>
    </div>
    <PanelConfiguracionModoCatalogo />
    <PanelConfiguracionTasaDeCambio />
    <PanelConfiguracionFacturacionElectronica />
    <PanelConfiguracionImportarExportarProductos />
    <PanelConfiguracionTiendasExternas />
    <PanelConfiguracionReiniciarStock />
  </div>
</template>

<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});
</script>
