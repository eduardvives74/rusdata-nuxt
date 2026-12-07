<template>
  <div class="rol-form">
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="nombre">Nombre del tipo *</label>
        <input
          id="nombre"
          v-model="nombre"
          type="text"
          required
          :disabled="isLoading"
          class="form-input"
          placeholder="Ej: Vendedor, Almacenero, Editor..."
        />
      </div>

      <h3>Acceso al menú del panel</h3>
      <p class="hint">Marca los elementos del panel a los que este tipo de usuario podrá acceder.</p>

      <div v-for="grupo in menuPanel" :key="grupo.titulo" class="grupo">
        <div class="grupo-head">
          <strong>{{ grupo.titulo }}</strong>
          <button type="button" class="link" @click="toggleGrupo(grupo)">
            {{ grupoCompleto(grupo) ? 'Quitar todos' : 'Marcar todos' }}
          </button>
        </div>
        <label v-for="item in grupo.items" :key="item.permiso" class="check">
          <input type="checkbox" :value="item.permiso" v-model="permisos" :disabled="isLoading" />
          <span>{{ item.label }}</span>
        </label>
      </div>

      <div class="form-actions">
        <button type="submit" :disabled="isLoading || !nombre.trim()" class="btn btn-primary">
          {{ isEditMode ? (isLoading ? 'Actualizando...' : 'Actualizar Tipo') : (isLoading ? 'Guardando...' : 'Crear Tipo') }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { menuPanel, type MenuGrupo } from '~/utils/menuPanel'

interface Props {
  rolData?: any
  isEditMode?: boolean
}
const props = withDefaults(defineProps<Props>(), { rolData: null, isEditMode: false })

const config = useRuntimeConfig()
const toast = useToast()

const nombre = ref('')
const permisos = ref<string[]>([])
const isLoading = ref(false)

const grupoCompleto = (grupo: MenuGrupo) => grupo.items.every(i => permisos.value.includes(i.permiso))
const toggleGrupo = (grupo: MenuGrupo) => {
  const claves = grupo.items.map(i => i.permiso)
  if (grupoCompleto(grupo)) {
    permisos.value = permisos.value.filter(p => !claves.includes(p))
  } else {
    permisos.value = [...new Set([...permisos.value, ...claves])]
  }
}

watch(() => props.rolData, (r) => {
  if (r && props.isEditMode) {
    nombre.value = r.nombre || ''
    permisos.value = Array.isArray(r.permisos) ? [...r.permisos] : []
  }
}, { immediate: true })

const emit = defineEmits<{ saved: [] }>()

const handleSubmit = async () => {
  if (!nombre.value.trim()) return
  isLoading.value = true
  try {
    const url = props.isEditMode
      ? `${config.public.apiBase}/roles/${props.rolData._id}`
      : `${config.public.apiBase}/roles`
    const res = await $fetch<any>(url, {
      method: props.isEditMode ? 'PUT' : 'POST',
      body: { nombre: nombre.value.trim(), permisos: permisos.value },
    })
    if (res.error) {
      await toast.error(res.message || 'Error al guardar el tipo', { position: 'top-end', timer: 4000 })
    } else {
      await toast.success(res.message || 'Tipo guardado correctamente', { position: 'top-end', timer: 3000 })
      emit('saved')
    }
  } catch (e) {
    console.error(e)
    await toast.error('Error de conexión', { position: 'top-end', timer: 4000 })
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.rol-form { padding: 1rem 0; }
.form-group { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.5rem; }
.form-input { border: 1px solid #ced4da; border-radius: 4px; padding: 0.6rem; font-size: 1rem; }
.hint { color: #6c757d; font-size: 0.9rem; margin: 0.25rem 0 1rem; }
.grupo { border: 1px solid #e1e5e9; border-radius: 8px; padding: 1rem 1.25rem; margin-bottom: 1rem; }
.grupo-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #833ABE; padding-bottom: 0.4rem; margin-bottom: 0.6rem; }
.link { background: none; border: none; color: #833ABE; cursor: pointer; font-size: 0.85rem; }
.check { display: flex; align-items: center; gap: 0.5rem; padding: 0.3rem 0; cursor: pointer; }
.form-actions { display: flex; justify-content: flex-end; margin-top: 1rem; }
</style>
