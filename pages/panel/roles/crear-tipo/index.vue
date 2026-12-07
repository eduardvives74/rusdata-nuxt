<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Nuevo Tipo de Usuario</h1>
    </div>
    <div class="panel-box">
      <FormsRegistroRol @saved="navigateTo('/panel/roles')" />
    </div>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({ middleware: ['auth'], layout: 'panel' })
</script>
