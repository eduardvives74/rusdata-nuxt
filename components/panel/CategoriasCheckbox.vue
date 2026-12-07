<template>
  <div>
    <div v-if="!deep" class="search-container mb-1">
      <input type="text" v-model="searchTerm" class="form-control" placeholder="Buscar categorías..." />
    </div>

    <div :class="deep === true ? 'sub-list-container' : 'list-box-container'">
      <ul>
        <li v-for="(categoria, index) in filteredOptions" :key="index">
          <div class="checkbox">
            <input 
              type="checkbox" 
              class="form-check-input"
              :checked="isSelected(getNormalizedCategoria(categoria))"
              :value="getNormalizedCategoria(categoria)"
              :name="categoria._custom?.value?.slug || categoria.slug" 
              @change="addCategoria($event, categoria)"
            >
            <label>{{ categoria._custom?.value?.nombre || categoria.nombre }}</label>
            <span class="cat-count">{{ conteoDe(categoria) }}</span>
          </div>
          <PanelCategoriasCheckbox
            v-if="(categoria._custom?.value?.childrens || categoria.childrens)?.length > 0"
            :options="categoria._custom?.value?.childrens || categoria.childrens"
            :deep="true"
            :seleccionados="seleccionados"
            :conteos="conteos"
            @addCategoria="addCategoria"
          />
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  options: {
    type: [Array, Object],
    default: null
  },
  seleccionados: {
    type: [Array, Object],
    default: () => []
  },
  deep: {
    type: Boolean,
    default: false
  },
  conteos: {
    type: Object,
    default: () => ({})
  },
})

const conteoDe = (categoria: any) => {
  const id = (categoria._custom?.value || categoria)._id?.toString()
  return props.conteos?.[id] ?? 0
}

const searchTerm = ref('')
const emit = defineEmits(['addCategoria'])

// Función para normalizar la estructura de la categoría
const getNormalizedCategoria = (categoria: any) => {
  const categoriaData = categoria._custom?.value || categoria
  return {
    _id: categoriaData._id,
    nombre: categoriaData.nombre,
    slug: categoriaData.slug,
    miniatura: categoriaData.miniatura,
    categoriaPadre: categoriaData.categoriaPadre,
    url: categoriaData.url
  }
}

// Función para verificar si una categoría está seleccionada
const isSelected = (categoria: any): boolean => {
  if (!Array.isArray(props.seleccionados)) return false
  
  return props.seleccionados.some((selected: any) => {
    const normalizedSelected = selected._custom?.value || selected
    return normalizedSelected._id === categoria._id
  })
}

function addCategoria($event: any, categoria: any) {
  emit('addCategoria', $event, getNormalizedCategoria(categoria))
}

// Función de búsqueda modificada para manejar la estructura _custom
const searchInCategory = (categoria: any, term: string): boolean => {
  const categoriaData = categoria._custom?.value || categoria
  const searchTermLower = term.toLowerCase()
  return (
    categoriaData.nombre?.toLowerCase().includes(searchTermLower) ||
    categoriaData.slug?.toLowerCase().includes(searchTermLower) ||
    (categoriaData.descripcion || '')?.toLowerCase().includes(searchTermLower)
  )
}

const filterCategories = (categories: any[], term: string) => {
  if (!term) return categories
  if (!Array.isArray(categories)) return []

  return categories.reduce((acc: any[], categoria: any) => {
    const categoriaData = categoria._custom?.value || categoria
    const categoryMatches = searchInCategory(categoria, term)
    const hasMatchingChildren = (categoriaData.childrens || []).some((child: any) => 
      searchInCategory(child, term) || 
      ((child._custom?.value?.childrens || child.childrens || []).length > 0 && 
        filterCategories(child._custom?.value?.childrens || child.childrens || [], term).length > 0)
    )

    if (categoryMatches) {
      acc.push({
        ...categoria,
        childrens: categoriaData.childrens || []
      })
    } else if (hasMatchingChildren) {
      acc.push({
        ...categoria,
        childrens: filterCategories(categoriaData.childrens || [], term)
      })
    }

    return acc
  }, [])
}

const filteredOptions = computed(() => {
  if (!searchTerm.value.trim() || !Array.isArray(props.options)) {
    return props.options
  }
  return filterCategories(props.options, searchTerm.value)
})
</script>

<style scoped>
.cat-count {
  margin-left: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  padding: 1px 7px;
  border-radius: 10px;
  background: #eef1f5;
  color: #64748b;
  border: 1px solid #dde3ea;
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
}
</style>