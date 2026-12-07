<!-- components/ImportProducts.vue -->
<template>
  <div class="space-y-4">
    <!-- File Input Area -->
    <div 
      class="border-2 border-dashed border-gray-300 rounded-lg p-8"
      :class="{ 'border-blue-500 bg-blue-50': isDragging }"
      @dragenter.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @dragover.prevent
      @drop.prevent="handleDrop"
    >
      <input
        type="file"
        ref="fileInput"
        accept=".csv"
        class="hidden"
        @change="handleFileSelect"
      />
      
      <div v-if="!selectedFile" class="d-flex align-center gap-1 my-1">
        <div class="d-flex align-center gap-1">
          Arrastra tu archivo CSV aquí o
          <button @click="$refs.fileInput.click()" class="btn">
            selecciona un archivo
          </button>
        </div>
        <div>Solo archivos CSV</div>
      </div>
      
      <div v-else class="d-flex align-center gap-1 my-1">
        <span class="d-block">{{ selectedFile.name }}</span>
        <button @click="clearFile" class="btn">
          Eliminar
        </button>
      </div>
    </div>

    <!-- Upload Button -->
    <div class="flex justify-center">
      <button
        @click="uploadFile"
        :disabled="!selectedFile || isUploading"
        class="btn"
      >
        <span v-if="isUploading"></span>
        {{ isUploading ? 'Importando...' : 'Importar Productos' }}
      </button>
    </div>

    <!-- Results -->
    <div v-if="result" class="mt-6">
      <div class="py-2 rounded-lg" :class="result.failed.length === 0 ? 'bg-green-100' : 'bg-yellow-100'">
        <h3 class="font-medium mb-2">Resultados de la importación:</h3>
        <div class="space-y-1">
          <p>Total de productos procesados: {{ result.total }}</p>
          <p class="text-green-700">Productos actualizados exitosamente: {{ result.updated }}</p>
          <p class="text-green-700">Productos creados exitosamente: {{ result.created }}</p>
          <p v-if="result.failed.length > 0" class="text-red-700">
            Productos con errores: {{ result.failed.length }}
          </p>
        </div>
      </div>

      <!-- Failed Updates -->
      <div v-if="result.failed.length > 0" class="mt-4 p-4 bg-red-100 rounded-lg">
        <h4 class="font-medium text-red-700 mb-2">Detalles de errores:</h4>
        <ul class="space-y-1 text-red-600">
          <li v-for="fail in result.failed" :key="fail.id">
            ID: {{ fail.id }} - {{ fail.error }}
          </li>
        </ul>
      </div>

      <div v-if="result.avisos?.length" class="mt-4 p-4 bg-yellow-100 rounded-lg">
        <h4 class="font-medium mb-2">Imágenes no descargadas ({{ result.avisos.length }}):</h4>
        <ul class="space-y-1">
          <li v-for="aviso in result.avisos" :key="aviso">{{ aviso }}</li>
        </ul>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="p-4 bg-red-100 text-red-700 rounded-lg">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
interface ImportResult {
  total: number
  updated: number
  failed: Array<{ id: string; error: string }>
  avisos?: string[]
}

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const isDragging = ref(false)
const isUploading = ref(false)
const error = ref('')
const result = ref<ImportResult | null>(null)

const clearFile = () => {
  selectedFile.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  result.value = null
  error.value = ''
}

const handleDrop = (e: DragEvent) => {
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    if (files[0].type === 'text/csv' || files[0].name.endsWith('.csv')) {
      selectedFile.value = files[0]
      error.value = ''
    } else {
      error.value = 'Por favor, selecciona un archivo CSV válido'
    }
  }
}

const handleFileSelect = (e: Event) => {
  const files = (e.target as HTMLInputElement).files
  if (files && files.length > 0) {
    selectedFile.value = files[0]
    error.value = ''
  }
}

const uploadFile = async () => {
  if (!selectedFile.value) return

  try {
    isUploading.value = true
    error.value = ''
    result.value = null

    const formData = new FormData()
    formData.append('file', selectedFile.value)

    const { data } = await useFetch<ImportResult>('/api/productos/import', {
      method: 'POST',
      body: formData
    })

    result.value = data.value as ImportResult
    if (data.value?.failed.length === 0) {
      selectedFile.value = null
      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }
  } catch (e) {
    console.error('Upload error:', e)
    error.value = e instanceof Error ? e.message : 'Error al importar productos'
  } finally {
    isUploading.value = false
  }
}
</script>