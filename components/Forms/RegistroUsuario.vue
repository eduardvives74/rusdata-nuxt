<template>
  <div class="user-registration-form">
    <form @submit.prevent="handleSubmit" class="registration-form">
      <!-- Información Personal -->
      <div class="form-section">
        <h3>Información Personal</h3>
        
        <div class="form-group">
          <label for="nombre">Nombre *</label>
          <input
            id="nombre"
            v-model="formData.nombre"
            type="text"
            required
            :disabled="isLoading"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="apellido">Apellido *</label>
          <input
            id="apellido"
            v-model="formData.apellido"
            type="text"
            required
            :disabled="isLoading"
            class="form-input"
          />
        </div>
      </div>

      <!-- Información de Cuenta -->
      <div class="form-section">
        <h3>Información de Cuenta</h3>
        
        <div class="form-group">
          <label for="correo">Correo Electrónico *</label>
          <input
            id="correo"
            v-model="formData.correo"
            type="email"
            required
            :disabled="isLoading"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="usuario">Usuario *</label>
          <input
            id="usuario"
            v-model="formData.usuario"
            type="text"
            required
            :disabled="isLoading"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="pswd">
            {{ isEditMode ? 'Nueva Contraseña (opcional)' : 'Contraseña *' }}
          </label>
          <input
            id="pswd"
            v-model="formData.pswd"
            type="password"
            :required="!isEditMode"
            :disabled="isLoading"
            class="form-input"
            :placeholder="isEditMode ? 'Dejar vacío para mantener la actual' : ''"
          />
        </div>

        <div class="form-group">
          <label for="confirmPassword">
            {{ isEditMode ? 'Confirmar Nueva Contraseña' : 'Confirmar Contraseña *' }}
          </label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            :required="!isEditMode && formData.pswd !== ''"
            :disabled="isLoading"
            class="form-input"
          />
        </div>
      </div>

      <!-- Tipo de Usuario (solo visible para SU) -->
      <div v-if="canCreateAdvancedUsers" class="form-section">
        <h3>Tipo de Usuario</h3>
        
        <div class="form-group">
          <label for="tipo">Tipo de Usuario</label>
          <select
            id="tipo"
            v-model="formData.tipo"
            :disabled="isLoading"
            class="form-select"
          >
            <option value="cliente">Cliente (sin acceso al panel)</option>
            <option v-for="r in roles" :key="r._id" :value="r.nombre">{{ r.nombre }}</option>
            <option value="SU">Superusuario</option>
          </select>
          <NuxtLink to="/panel/roles" class="hint-link">Gestionar tipos de usuario →</NuxtLink>
        </div>
      </div>

      <!-- Botones -->
      <div class="form-actions">
        <button
          v-if="!isEditMode"
          type="button"
          @click="resetForm"
          :disabled="isLoading"
          class="btn btn-secondary"
        >
          Limpiar
        </button>
        
        <button
          type="submit"
          :disabled="isLoading || !isFormValid"
          class="btn btn-primary"
        >
          {{ isEditMode ?  isLoading ? 'Actualizando...' : 'Actualizar Usuario' :  isLoading ? 'Registrando...' : 'Registrar Usuario'}}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { userAuthStore } from '~/store/auth'
import { useToast } from '~/composables/useToast'

// Interfaces
interface Props {
  userData?: any
  isEditMode?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  userData: null,
  isEditMode: false
})

interface UserFormData {
  correo: string
  pswd: string
  nombre: string
  apellido: string
  usuario: string
  tipo: string
}

interface ApiResponse {
  error?: boolean
  success?: boolean
  code?: string
  message?: string
  id?: string
  nombre?: string
  data?: {
    id: string
    nombre: string
    apellido: string
    correo: string
    usuario: string
    tipo: string
    empresa?: string
    direccion?: object
    telefono?: string
    avatar?: object
    actualizadoEn: string
  }
}

// Composables y stores
const config = useRuntimeConfig()
const authStore = userAuthStore()
const toast = useToast()

// Estado reactivo
const formData = ref<UserFormData>({
  correo: '',
  pswd: '',
  nombre: '',
  apellido: '',
  usuario: '',
  tipo: 'cliente'
})

const confirmPassword = ref('')
const isLoading = ref(false)
const roles = ref<Array<{ _id: string; nombre: string }>>([])

// Cargar tipos de usuario disponibles (solo relevante para SU)
onMounted(async () => {
  try {
    const res = await $fetch<{ roles: Array<{ _id: string; nombre: string }> }>(`${config.public.apiBase}/roles`)
    roles.value = res.roles || []
  } catch (e) {
    console.error('No se pudieron cargar los tipos de usuario', e)
  }
})

// Computed properties
const authUserData = computed(() => authStore.getAuthData)

// Verificar si el usuario actual puede crear usuarios avanzados (solo SU)
const canCreateAdvancedUsers = computed(() => {
  return authUserData.value?.tipo === 'SU'
})

// Validación del formulario
const isFormValid = computed(() => {
  const basicValidation = (
    formData.value.correo.trim() !== '' &&
    formData.value.nombre.trim() !== '' &&
    formData.value.apellido.trim() !== '' &&
    formData.value.usuario.trim() !== ''
  )

  // For edit mode
  if (props.isEditMode) {
    // If no password, it's valid
    if (formData.value.pswd === '') {
      return basicValidation
    }
    // If password provided, must match and be at least 6 characters
    return basicValidation &&
      formData.value.pswd === confirmPassword.value &&
      formData.value.pswd.length >= 6
  }

  // For creation, password is required
  return basicValidation &&
    formData.value.pswd.trim() !== '' &&
    formData.value.pswd === confirmPassword.value &&
    formData.value.pswd.length >= 6
})

// Métodos
const resetForm = () => {
  formData.value = {
    correo: '',
    pswd: '',
    nombre: '',
    apellido: '',
    usuario: '',
    tipo: 'cliente'
  }
  confirmPassword.value = ''
}

const validateForm = async (): Promise<boolean> => {
  // Validate basic fields
  if (!formData.value.correo.trim() || !formData.value.nombre.trim() ||
      !formData.value.apellido.trim() || !formData.value.usuario.trim()) {
    await toast.error('Todos los campos marcados con * son obligatorios', {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
    return false
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(formData.value.correo)) {
    await toast.error('Por favor ingresa un correo electrónico válido', {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
    return false
  }

  // For creation mode, password is required
  if (!props.isEditMode) {
    if (!formData.value.pswd.trim()) {
      await toast.error('La contraseña es obligatoria', {
        position: 'top-end',
        timer: 3000,
        showCloseButton: true
      })
      return false
    }
  }

  // If password provided (creation or edit), validate it
  if (formData.value.pswd.trim() !== '') {
    if (formData.value.pswd !== confirmPassword.value) {
      await toast.error('Las contraseñas no coinciden', {
        position: 'top-end',
        timer: 3000,
        showCloseButton: true
      })
      return false
    }

    if (formData.value.pswd.length < 6) {
      await toast.error('La contraseña debe tener al menos 6 caracteres', {
        position: 'top-end',
        timer: 3000,
        showCloseButton: true
      })
      return false
    }
  }

  return true
}

const handleSubmit = async () => {
  if (!(await validateForm())) return

  isLoading.value = true

  try {
    const url = props.isEditMode
      ? `${config.public.apiBase}/usuarios/${props.userData.id}`
      : `${config.public.apiBase}/usuarios`

    const method = props.isEditMode ? 'PUT' : 'POST'

    const bodyData: any = {
      correo: formData.value.correo.trim(),
      nombre: formData.value.nombre.trim(),
      apellido: formData.value.apellido.trim(),
      usuario: formData.value.usuario.trim(),
      tipo: formData.value.tipo
    }

    // For edit mode, include password and confirmation if provided
    if (props.isEditMode) {
      if (formData.value.pswd.trim() !== '') {
        bodyData.pswd = formData.value.pswd
        bodyData.confirmPswd = confirmPassword.value
      }
    } else {
      // For creation, always include password
      bodyData.pswd = formData.value.pswd
      bodyData.confirmPswd = confirmPassword.value
    }

    const response = await $fetch<ApiResponse>(url, {
      method,
      body: bodyData
    })

    // Handle response and show appropriate messages
    if (response.error) {
      let errorMessage = ''
      switch (response.code) {
        case 'USER_EXISTS':
          errorMessage = 'El correo electrónico o usuario ya existe'
          break
        case 'EMAIL_EXISTS':
          errorMessage = 'El correo electrónico ya está en uso por otro usuario'
          break
        case 'PASSWORD_MISMATCH':
          errorMessage = 'Las contraseñas no coinciden'
          break
        case 'MISSING_PASSWORD_CONFIRMATION':
          errorMessage = 'Confirmación de contraseña requerida'
          break
        default:
          errorMessage = response.message || 'Error al procesar la solicitud'
      }

      await toast.error(errorMessage, {
        position: 'top-end',
        timer: 4000,
        showCloseButton: true
      })
    } else {
      const successMessage = props.isEditMode
        ? response.message || `Usuario actualizado exitosamente`
        : response.message || `Usuario registrado exitosamente`

      await toast.success(successMessage, {
        position: 'top-end',
        timer: 3000,
        showCloseButton: true
      })

      if (!props.isEditMode) {
        resetForm()
      }

      const eventName = props.isEditMode ? 'userUpdated' : 'userRegistered'
      const userData = response.data || response
      emit(eventName, {
        id: userData.id,
        nombre: userData.nombre
      })
    }
  } catch (error: any) {
    console.error('Error al registrar usuario:', error)
    
    let errorMessage = ''
    if (error.status === 403) {
      errorMessage = 'No tienes permisos para realizar esta acción'
    } else if (error.status === 500) {
      errorMessage = 'Error interno del servidor. Intenta nuevamente.'
    } else {
      errorMessage = 'Error de conexión. Verifica tu conexión a internet.'
    }
    
    await toast.error(errorMessage, {
      position: 'top-end',
      timer: 4000,
      showCloseButton: true
    })
  } finally {
    isLoading.value = false
  }
}

// Emits
const emit = defineEmits<{
  userRegistered: [user: { id: string; nombre: string }]
  userUpdated: [user: { id: string; nombre: string }]
}>()

watch(() => props.userData, (newUserData) => {
  if (newUserData && props.isEditMode) {
    formData.value = {
      correo: newUserData.correo || '',
      pswd: '', // Don't load password for security
      nombre: newUserData.nombre || '',
      apellido: newUserData.apellido || '',
      usuario: newUserData.usuario || '',
      tipo: newUserData.tipo || 'cliente'
    }
  }
}, { immediate: true })
</script>

<style scoped>
.user-registration-form {
  margin: 0 auto;
  padding: 2rem;
}

.registration-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-section {
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  padding: 1.5rem;
  background-color: #f8f9fa;
}

.form-section h3 {
  margin: 0 0 1rem 0;
  color: #495057;
  font-size: 1.1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-group label {
  font-weight: 500;
  color: #495057;
}

.form-input,
.form-select {
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #80bdff;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.form-input:disabled,
.form-select:disabled {
  background-color: #e9ecef;
  opacity: 1;
}

.hint-link {
  display: inline-block;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: #833ABE;
  text-decoration: none;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}


.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #545b62;
}

@media (max-width: 768px) {
  .user-registration-form {
    padding: 1rem;
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style>