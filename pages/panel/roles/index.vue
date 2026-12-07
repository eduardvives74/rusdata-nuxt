<template>
  <div>
    <div class="panel-box mb-2 d-flex justify-between align-center">
      <h1>Tipos de Usuario</h1>
      <NuxtLink to="/panel/roles/crear-tipo" class="btn btn-primary">
        <i class="fa fa-plus"></i> Nuevo Tipo
      </NuxtLink>
    </div>
    <div class="panel-box">
      <h2>Lista de tipos</h2>
      <table class="table-roles mt-2">
        <thead>
          <tr>
            <th class="nombre">Nombre</th>
            <th>Accesos</th>
            <th class="opciones"></th>
          </tr>
        </thead>
        <tbody v-if="loading">
          <tr><td colspan="3" class="text-center">Cargando...</td></tr>
        </tbody>
        <tbody v-else-if="roles.length === 0">
          <tr><td colspan="3" class="text-center">No hay tipos creados.</td></tr>
        </tbody>
        <tbody v-else>
          <tr v-for="r in roles" :key="r._id">
            <td class="nombre"><strong>{{ r.nombre }}</strong></td>
            <td>{{ resumenAccesos(r.permisos) }}</td>
            <td class="opciones">
              <NuxtLink :to="`/panel/roles/${r._id}`" class="btn-alt">
                <i class="fa fa-pencil"></i> Editar
              </NuxtLink>
              <button class="btn-alt" @click="eliminar(r)">
                <i class="fa fa-trash"></i> Borrar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Swal from 'sweetalert2'
import { permisosDisponibles } from '~/utils/menuPanel'

definePageMeta({ middleware: ['auth'], layout: 'panel' })

const config = useRuntimeConfig()
const roles = ref<Array<{ _id: string; nombre: string; permisos: string[] }>>([])
const loading = ref(true)

async function cargar() {
  loading.value = true
  try {
    const res = await $fetch<any>(`${config.public.apiBase}/roles`)
    roles.value = res.roles || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
cargar()

const resumenAccesos = (permisos: string[]) => {
  if (!permisos?.length) return 'Sin accesos'
  return `${permisos.length} de ${permisosDisponibles().length} accesos`
}

async function eliminar(r: { _id: string; nombre: string }) {
  const result = await Swal.fire({
    title: `¿Borrar el tipo "${r.nombre}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#833ABE',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, borrar',
    cancelButtonText: 'Cancelar',
  })
  if (!result.isConfirmed) return
  const res = await $fetch<any>(`${config.public.apiBase}/roles/${r._id}`, { method: 'DELETE' })
  if (res.success) {
    await cargar()
    Swal.fire(res.message || 'Tipo eliminado', '', 'success')
  } else {
    Swal.fire('No se pudo eliminar', res.message || '', 'error')
  }
}
</script>

<style lang="scss" scoped>
.table-roles {
  width: 100%;
  .nombre { text-align: left; }
  .opciones { width: 20%; text-align: right; white-space: nowrap; }
}
.btn-alt { margin-left: 0.5rem; }
.justify-between { justify-content: space-between; }
.align-center { align-items: center; }
</style>
