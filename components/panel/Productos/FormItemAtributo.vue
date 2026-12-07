<template>
  <form @submit.prevent="edit ? actualizarItemAtributo() : publicarItemAtributo()" class="form px-1 mb-1">
    <h1 class="my-1">{{ edit ? "Editar Valor de Atributo" : "Crear Valor de Atributo" }}</h1>

    <input v-if="edit" :value="itemAtributoEdit.atributoID" name="atributoID" type="hidden" />
    <input v-else :value="itemAtributo.atributoID" name="atributoID" type="hidden" />

    <div class="input">
      <label for="nombre">Nombre de la Valor de Atributo</label>
      <input v-if="edit" v-model="itemAtributoEdit.nombre" name="nombre" type="text" />
      <input v-else v-model="itemAtributo.nombre" name="nombre" type="text" />
    </div>
    <div class="input">
      <label for="slug">Slug</label>
      <input v-if="edit" v-model="itemAtributoEdit.slug" name="slug" type="text" />
      <input v-else v-model="itemAtributo.slug" name="slug" type="text" />
    </div>
    <div class="mb-1">
      <label for="titulo" class="d-block mb-1">Descripcion de Valor de Atributo</label>
      <TiptapEditor v-if="edit" v-model:modelValue="itemAtributoEdit.descripcion" />
      <TiptapEditor v-else v-model:modelValue="itemAtributo.descripcion" />
    </div>
    <div class="input">
      <label for="imagen">Imagen de Valor de Atributo</label>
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
          edit ? 'Editar Valor de Atributo' : 'Crear Valor de Atributo'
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
import type { itemAtributoProducto } from '~/types/atributo-producto/item-atributo';
const config = useRuntimeConfig();

const props = defineProps<{
  idAtributo: String | null;
  pageSlug: String | String[] | null;
  edit: boolean | undefined;
  itemAtributoEdit: itemAtributoProducto
}>()

const { idAtributo, pageSlug, edit, itemAtributoEdit } = toRefs(props)

const emit = defineEmits(['getItemAtributos', 'noEdit'])

const emptyValue: itemAtributoProducto = {
  nombre: '',
  slug: '',
  descripcion: '',
  miniatura: null,
  atributoID: ''
}
const error = ref(false)
const errorMessage = ref('')
const success = ref(false)
const successMessage = ref('')
const uploadPercent = ref(0)
const cargandoArchivo = ref(false)
const itemAtributo: Ref<itemAtributoProducto> = ref(emptyValue)

watch(idAtributo, (value: any) => {
  if (value !== null) {
    itemAtributo.value.atributoID = value
  } 
}, { deep: true, immediate: true })

watch(itemAtributoEdit, (value: any) => {
  if (value !== null) {
    itemAtributo.value = itemAtributoEdit.value
  } 
}, { deep: true, immediate: true })

watch(edit, (value: any) => {
  if (value) {
    itemAtributo.value = itemAtributoEdit.value
  } else {
    itemAtributo.value = emptyValue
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
    itemAtributo.value.miniatura = response.data.archivos_subidos[0]
  } else {
    error.value = true
    errorMessage.value = 'Error subiendo archivo, intente nuevamente'
  }
  cargandoArchivo.value = false
}

// Guardat en Base de Datos
const publicarItemAtributo = async function () {
  const response = await axios({
    method: 'POST',
    url: `${config.public.apiBase}/productos/atributos/${pageSlug.value}/items`,
    data: itemAtributo.value,
  })
  if (response.data.success) {
    success.value = true
    successMessage.value = response.data.message
    itemAtributo.value = emptyValue
    emit('getItemAtributos')
  } else {
    error.value = true
    errorMessage.value = response.data.message
  }
}

// Actualizar Registro en Base de Datos
const actualizarItemAtributo = async function () {
  const catUpdate = {
    ...itemAtributoEdit.value
  }

  const response = await axios({
    method: 'PUT',
    url: `${config.public.apiBase}/productos/atributos/${pageSlug.value}/items/id/${catUpdate._id}`,
    data: catUpdate,
  })
  if (response.data.success) {
    success.value = true
    successMessage.value = response.data.message
    emit('noEdit')
    emit('getItemAtributos')
  } else {
    error.value = true
    errorMessage.value = response.data.message
  }
}

const cancelEdit = function () {
  emit('noEdit')
}
</script>