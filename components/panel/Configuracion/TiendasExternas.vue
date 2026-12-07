<template>
  <div class="panel-box mb-2">
    <h2>Tiendas Externas (Stock Multitienda)</h2>
    <p class="text-muted mb-2">
      Registra otras tiendas con el mismo sistema para consultar su stock por SKU.
      El endpoint que debes compartir con otras tiendas es:
      <strong>{{ endpointPropio }}</strong>
    </p>

    <!-- Formulario agregar / editar -->
    <div class="form-tienda mb-2">
      <div class="d-flex" style="gap: 1rem; align-items: flex-end;">
        <div class="col-4">
          <div class="input">
            <label><strong>Nombre de la tienda</strong></label>
            <input v-model="form.nombre" type="text" placeholder="Ej: Tienda Lima" />
          </div>
        </div>
        <div class="col-5">
          <div class="input">
            <label><strong>Endpoint de stock</strong></label>
            <input
              v-model="form.endpoint"
              type="text"
              placeholder="Ej: https://otratienda.com/api/stock-externo"
            />
          </div>
        </div>
        <div class="col-1">
          <label class="d-flex" style="align-items: center; gap: 0.5rem; cursor: pointer;">
            <input type="checkbox" v-model="form.activo" />
            <span>Activo</span>
          </label>
        </div>
        <div class="col-2 d-flex" style="gap: 0.5rem;">
          <button class="btn" @click="guardar" :disabled="guardando">
            <i v-if="guardando" class="fas fa-spinner fa-spin"></i>
            <span>{{ editandoId ? 'Actualizar' : 'Agregar' }}</span>
          </button>
          <button v-if="editandoId" class="btn btn-danger" @click="cancelarEdicion">
            Cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- Tabla de tiendas -->
    <div v-if="cargando" class="text-center py-2">Cargando...</div>
    <table v-else-if="tiendas.length > 0" class="table-tiendas">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Endpoint</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="tienda in tiendas" :key="tienda._id">
          <td>{{ tienda.nombre }}</td>
          <td class="endpoint-cell">{{ tienda.endpoint }}</td>
          <td>
            <Etiqueta :label="tienda.activo ? 'Activo' : 'Inactivo'" :variant="tienda.activo ? 'success' : 'danger'" />
          </td>
          <td>
            <div class="d-flex" style="gap: 0.5rem;">
              <button class="btn btn-sm" @click="editar(tienda)">
                <i class="fa fa-pencil"></i>
              </button>
              <button class="btn btn-danger btn-sm" @click="eliminar(tienda._id, tienda.nombre)">
                <i class="fa fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else class="text-muted">No hay tiendas externas registradas.</p>
  </div>
</template>

<script lang="ts" setup>
import axios from 'axios'
import Swal from 'sweetalert2'

const config = useRuntimeConfig()
const { success, error } = useToast()

const cargando = ref(true)
const guardando = ref(false)
const tiendas: any = ref([])
const editandoId = ref<string | null>(null)

const form = ref({
  nombre: '',
  endpoint: '',
  activo: true,
})

const endpointPropio = computed(() => {
  return `${config.public.apiBase}/stock-externo`
})

async function getTiendas() {
  try {
    cargando.value = true
    const res = await axios(`${config.public.apiBase}/tiendas-externas`)
    tiendas.value = res.data.tiendas ?? []
  } catch {
    tiendas.value = []
  } finally {
    cargando.value = false
  }
}
getTiendas()

async function guardar() {
  if (!form.value.nombre || !form.value.endpoint) {
    await error('Completa nombre y endpoint.')
    return
  }
  guardando.value = true
  try {
    if (editandoId.value) {
      await axios(`${config.public.apiBase}/tiendas-externas/id/${editandoId.value}`, {
        method: 'PUT',
        data: form.value,
      })
      await success('Tienda actualizada correctamente.')
    } else {
      await axios(`${config.public.apiBase}/tiendas-externas`, {
        method: 'POST',
        data: form.value,
      })
      await success('Tienda agregada correctamente.')
    }
    resetForm()
    getTiendas()
  } catch {
    await error('Error al guardar la tienda.')
  } finally {
    guardando.value = false
  }
}

function editar(tienda: any) {
  editandoId.value = tienda._id
  form.value = {
    nombre: tienda.nombre,
    endpoint: tienda.endpoint,
    activo: tienda.activo,
  }
}

function cancelarEdicion() {
  resetForm()
}

function resetForm() {
  editandoId.value = null
  form.value = { nombre: '', endpoint: '', activo: true }
}

async function eliminar(id: string, nombre: string) {
  const result = await Swal.fire({
    title: `¿Eliminar "${nombre}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#833ABE',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
  })
  if (result.isConfirmed) {
    try {
      await axios(`${config.public.apiBase}/tiendas-externas/id/${id}`, { method: 'DELETE' })
      await success('Tienda eliminada.')
      getTiendas()
    } catch {
      await error('Error al eliminar la tienda.')
    }
  }
}
</script>

<style lang="scss" scoped>
.table-tiendas {
  width: 100%;
  border-collapse: collapse;

  th, td {
    padding: 0.6rem 0.8rem;
    border-bottom: 1px solid rgba($primary, 0.1);
    text-align: left;
  }

  th {
    font-weight: 600;
    background: rgba($primary, 0.05);
  }

  .endpoint-cell {
    font-size: 0.85rem;
    word-break: break-all;
    color: #555;
  }
}

.btn-sm {
  padding: 0.3rem 0.6rem;
  font-size: 0.85rem;
}

.text-muted {
  color: #888;
  font-size: 0.9rem;
}
</style>
