<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Crear Usuario</h1>
    </div>
    <div class="panel-box mb-2">
      <FormsRegistroUsuario />
    </div>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
  layout: "panel",
})
</script>