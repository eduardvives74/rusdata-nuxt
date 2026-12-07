<template>
  <form @submit.prevent="edit ? actualizarEtiqueta() : publicarEtiqueta()" class="form px-1 mb-1">
    <h1 class="my-1">{{ edit ? "Editar Etiqueta" : "Crear Etiqueta" }}</h1>
    <div class="input">
      <label for="nombre">Nombre de la Etiqueta</label>
      <input v-if="edit" v-model="etiquetaEdit.nombre" name="nombre" type="text" />
      <input v-else v-model="etiqueta.nombre" name="nombre" type="text" />
    </div>
    <div class="input">
      <label for="slug">Slug</label>
      <input v-if="edit" v-model="etiquetaEdit.slug" name="slug" type="text" />
      <input v-else v-model="etiqueta.slug" name="slug" type="text" />
    </div>
    <div class="mb-1">
      <label for="titulo" class="d-block mb-1">Descripcion de Etiqueta</label>
      <TiptapEditor v-if="edit" v-model:modelValue="etiquetaEdit.descripcion" />
      <TiptapEditor v-else v-model:modelValue="etiqueta.descripcion" />
    </div>
    <div class="input">
      <label for="imagen">Imagen de Etiqueta</label>
      <input name="imagen" type="file" @change="subirArchivo($event)" />
      <transition name="fade-in" mode="out-in">
        <div v-if="uploadPercent > 0">
          <span>Subiendo Archivo: {{ uploadPercent }}% Completado</span>
        </div>
      </transition>
    </div>
    <div class="d-flex justify-between">
      <button v-if="edit" @click="cancelEdit()" class="btn-alt" type="submit">
        Cancelar Editar
      </button>
      <button class="btn" type="submit" :disabled="cargandoArchivo">
        {{
          edit ? 'Editar Etiqueta' : 'Crear Etiqueta'
        }}
      </button>
    </div>
  </form>
  <transition name="fade-in" mode="out-in">
    <div v-if="error" class="error-message">
      {{ errorMessage }}
    </div>
  </transition>
  <transition name="fade-in" mode="out-in">
    <div v-if="success" class="success-message">
      {{ successMessage }}
    </div>
  </transition>
</template>

<script lang="ts" setup>
import axios from 'axios'
import type { etiquetaProducto } from '~/types/etiqueta-producto';
const config = useRuntimeConfig();

const props = defineProps<{
  edit: boolean | undefined;
  etiquetaEdit: etiquetaProducto
}>()

const { edit, etiquetaEdit } = toRefs(props)

const emit = defineEmits(['getEtiquetas', 'noEdit'])

const emptyValue: etiquetaProducto = {
  nombre: '',
  slug: '',
  descripcion: '',
  miniatura: null
}
const error = ref(false)
const errorMessage = ref('')
const success = ref(false)
const successMessage = ref('')
const uploadPercent = ref(0)
const cargandoArchivo = ref(false)
const etiqueta: Ref<etiquetaProducto> = ref(emptyValue)

watch(etiquetaEdit, (value: any) => {
  if (value !== null) {
    etiqueta.value = etiquetaEdit.value
  } 
}, { deep: true, immediate: true })

watch(edit, (value: any) => {
  if (value) {
    etiqueta.value = etiquetaEdit.value
  } else {
    etiqueta.value = emptyValue
  }
}, { deep: true, immediate: true })

// Subir Archivo
const subirArchivo = async function (e: any) {
  const file = e.target.files[0];
  const data = new FormData();
  data.append("archivos", file)

  cargandoArchivo.value = true

  const response = await axios({
    method: 'POST',
    url: `${config.public.apiBase}/upload/archivo`,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data,
    onUploadProgress: (progressEvent: any) => {
      let percent: any = Math.round((progressEvent.loaded / progressEvent.total) * 100)
      uploadPercent.value = parseInt(percent);
    }
  })
  if (response.data.success) {
    etiqueta.value.miniatura = response.data.archivos_subidos[0]
  } else {
    error.value = true
    errorMessage.value = 'Error subiendo archivo, intente nuevamente'
  }
  cargandoArchivo.value = false
}

// Guardat en Base de Datos
const publicarEtiqueta = async function () {
  const response = await axios({
    method: 'POST',
    url: `${config.public.apiBase}/productos/etiquetas`,
    data: etiqueta.value,
  })
  if (response.data.success) {
    success.value = true
    successMessage.value = response.data.message
    etiqueta.value = emptyValue
    emit('getEtiquetas')
  } else {
    error.value = true
    errorMessage.value = response.data.message
  }
}

// Actualizar Registro en Base de Datos
const actualizarEtiqueta = async function () {
  const catUpdate = {
    ...etiquetaEdit.value
  }

  const response = await axios({
    method: 'PUT',
    url: `${config.public.apiBase}/productos/etiquetas/id/${catUpdate._id}`,
    data: catUpdate,
  })
  if (response.data.success) {
    success.value = true
    successMessage.value = response.data.message
    emit('noEdit')
    emit('getEtiquetas')
  } else {
    error.value = true
    errorMessage.value = response.data.message
  }
}

const cancelEdit = function () {
  emit('noEdit')
}
</script>