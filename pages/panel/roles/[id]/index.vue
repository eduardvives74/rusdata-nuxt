<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Editar Tipo de Usuario</h1>
    </div>
    <div class="panel-box">
      <p v-if="loading">Cargando...</p>
      <FormsRegistroRol
        v-else-if="rolData"
        :rol-data="rolData"
        :is-edit-mode="true"
        @saved="navigateTo('/panel/roles')"
      />
      <p v-else>Tipo no encontrado.</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({ middleware: ['auth'], layout: 'panel' })

const config = useRuntimeConfig()
const route = useRoute()
const rolData = ref<any>(null)
const loading = ref(true)

try {
  const res = await $fetch<any>(`${config.public.apiBase}/roles/${route.params.id}`)
  if (res.success) rolData.value = res.rol
} catch (e) {
  console.error(e)
} finally {
  loading.value = false
}
</script>
