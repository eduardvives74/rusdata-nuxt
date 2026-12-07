<template>
  <form @submit.prevent="edit ? actualizarAtributo() : publicarAtributo()" class="form px-1 mb-1">
    <h1 class="my-1">{{ edit ? "Editar Atributo" : "Crear Atributo" }}</h1>
    <div class="input">
      <label for="nombre">Nombre de la Atributo</label>
      <input v-if="edit" v-model="atributoEdit.nombre" name="nombre" type="text" />
      <input v-else v-model="atributo.nombre" name="nombre" type="text" />
    </div>
    <div class="input">
      <label for="slug">Slug</label>
      <input v-if="edit" v-model="atributoEdit.slug" name="slug" type="text" />
      <input v-else v-model="atributo.slug" name="slug" type="text" />
    </div>
    <div class="d-flex justify-between">
      <button v-if="edit" @click="cancelEdit()" class="btn-alt" type="submit">
        Cancelar Editar
      </button>
      <button class="btn" type="submit">
        {{
          edit ? 'Editar Atributo' : 'Crear Atributo'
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
import type { atributoProducto } from '~/types/atributo-producto/atributo';
const config = useRuntimeConfig();

const props = defineProps<{
  edit: boolean | undefined;
  atributoEdit: atributoProducto
}>()

const { edit, atributoEdit } = toRefs(props)

const emit = defineEmits(['getAtributos', 'noEdit'])

const emptyValue: atributoProducto = {
  nombre: '',
  slug: '',
}
const error = ref(false)
const errorMessage = ref('')
const success = ref(false)
const successMessage = ref('')
const atributo: Ref<atributoProducto> = ref(emptyValue)

watch(atributoEdit, (value: any) => {
  if (value !== null) {
    atributo.value = atributoEdit.value
  } 
}, { deep: true, immediate: true })

watch(edit, (value: any) => {
  if (value) {
    atributo.value = atributoEdit.value
  } else {
    atributo.value = emptyValue
  }
}, { deep: true, immediate: true })


// Guardat en Base de Datos
const publicarAtributo = async function () {
  const response = await axios({
    method: 'POST',
    url: `${config.public.apiBase}/productos/atributos`,
    data: atributo.value,
  })
  if (response.data.success) {
    success.value = true
    successMessage.value = response.data.message
    atributo.value = emptyValue
    emit('getAtributos')
  } else {
    error.value = true
    errorMessage.value = response.data.message
  }
}

// Actualizar Registro en Base de Datos
const actualizarAtributo = async function () {
  const catUpdate = {
    ...atributoEdit.value
  }

  const response = await axios({
    method: 'PUT',
    url: `${config.public.apiBase}/productos/atributos/id/${catUpdate._id}`,
    data: catUpdate,
  })
  if (response.data.success) {
    success.value = true
    successMessage.value = response.data.message
    emit('noEdit')
    emit('getAtributos')
  } else {
    error.value = true
    errorMessage.value = response.data.message
  }
}

const cancelEdit = function () {
  emit('noEdit')
}
</script>