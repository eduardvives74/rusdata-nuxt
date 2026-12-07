<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Slider Principal</h1>
    </div>
    <PanelConfiguracionSliderPrincipal />
  </div>
</template>

<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});
</script>
