<template>
  <form @submit.prevent="edit ? actualizarCategoria() : publicarCategoria()"
    class="form position-sticky top-40 px-1 mb-1">
    <h1 class="my-1">{{ edit ? "Editar Categoria" : "Crear Categoria" }}</h1>
    <div class="input">
      <label for="nombre">Nombre de la Categoria</label>
      <input v-if="edit" v-model="categoriaEdit.nombre" name="nombre" type="text" />
      <input v-else v-model="categoria.nombre" name="nombre" type="text" />
    </div>
    <div class="input">
      <label for="slug">Slug</label>
      <input v-if="edit" v-model="categoriaEdit.slug" name="slug" type="text" />
      <input v-else v-model="categoria.slug" name="slug" type="text" />
    </div>
    <div class="mb-1">
      <label for="titulo" class="d-block mb-1">Descripcion de Categoria</label>
      <TiptapEditor v-if="edit" v-model:modelValue="categoriaEdit.descripcion" />
      <TiptapEditor v-else v-model:modelValue="categoria.descripcion" />
    </div>
    <div class="input">
      <label for="categoriaPadre">Categoria Padre</label>
      <PanelSelectCategoriasAnidadas v-if="edit" :categories="categorias" v-model="categoriaEdit.categoriaPadre" />
      <PanelSelectCategoriasAnidadas v-else :categories="categorias" v-model="categoria.categoriaPadre" />
    </div>
    <div class="input">
      <label for="imagen">Imagen de Categoria</label>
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
          edit ? 'Editar Categoria' : 'Crear Categoria'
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
import type { categoriaProducto } from '~/types/categoria-producto';

import { useToast } from '~/composables/useToast'
const toast = useToast()

const config = useRuntimeConfig();

const props = defineProps<{
  categorias: categoriaProducto[];
  edit: boolean | undefined;
  categoriaEdit: categoriaProducto
}>()

const { categorias, edit, categoriaEdit } = toRefs(props)

const emit = defineEmits(['getCategorias', 'noEdit'])

const emptyValue: categoriaProducto = {
  nombre: '',
  slug: '',
  descripcion: '',
  miniatura: null,
  categoriaPadre: null
}
const error = ref(false)
const errorMessage = ref('')
const success = ref(false)
const successMessage = ref('')
const uploadPercent = ref(0)
const cargandoArchivo = ref(false)
const categoria: Ref<categoriaProducto> = ref(emptyValue)

watch(categoriaEdit, (value: any) => {
  if (value !== null) {
    categoria.value = categoriaEdit.value
    // descripcionCategoria.value.setHTML(categoria.value.descripcion)
  }
}, { deep: true, immediate: true })

watch(edit, (value: any) => {
  if (value) {
    categoria.value = categoriaEdit.value
  } else {
    categoria.value = emptyValue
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
    categoria.value.miniatura = response.data.archivos_subidos[0]
  } else {
    error.value = true
    errorMessage.value = 'Error subiendo archivo, intente nuevamente'
  }
  cargandoArchivo.value = false
}

// Guardat en Base de Datos
const publicarCategoria = async function () {
  const response = await axios({
    method: 'POST',
    url: `${config.public.apiBase}/productos/categorias`,
    data: categoria.value,
  })
  if (response.data.success) {
    toast.success(response.data.message, {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
    categoria.value = emptyValue
    emit('getCategorias')
  } else {
    toast.error(response.data.message, {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
  }
}

// Actualizar Registro en Base de Datos
const actualizarCategoria = async function () {
  const catUpdate = {
    ...categoriaEdit.value
  }
  const response = await axios({
    method: 'PUT',
    url: `${config.public.apiBase}/productos/categorias/id/${catUpdate._id}`,
    data: catUpdate,
  })
  if (response.data.success) {
    toast.success(response.data.message, {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
    emit('noEdit')
    emit('getCategorias')
  } else {
    toast.error(response.data.message, {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
  }
}

const cancelEdit = function () {
  emit('noEdit')
}
</script>