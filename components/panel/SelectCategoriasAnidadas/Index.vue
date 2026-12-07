<!-- components/NestedCategorySelect.vue -->
<template>
  <div class="category-select-container">
    <!-- Search input -->
    <input
      type="text"
      v-model="searchTerm"
      placeholder="Buscar categoría..."
      class="search-input"
      @focus="isOpen = true"
    />
    
    <!-- Custom select dropdown -->
    <div class="select-wrapper">
      <div
        class="select-display"
        @click="isOpen = !isOpen"
      >
        {{ selectedLabel || 'Seleccionar categoría' }}
      </div>
      
      <!-- Dropdown options -->
      <div
        v-if="isOpen"
        class="options-container"
      >
        <div 
          class="option-item"
          @click="handleSelect('')"
        >
          Seleccionar categoría
        </div>
        <PanelSelectCategoriasAnidadasRecursiveOptions 
          :categories="filteredCategories"
          :level="0"
          :selected-id="modelValue?._id"
          @select="handleSelect"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  categories: {
    type: Array,
    required: true,
    default: () => []
  },
  modelValue: {
    type: [Object, String, null],
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const searchTerm = ref('')
const isOpen = ref(false)

const selectedLabel = computed(() => {
  return props.modelValue?.nombre || ''
})

const filterCategories = (categories, term) => {
  if (!term) return categories
  
  const matchesSearch = (category) => {
    return category.nombre.toLowerCase().includes(term.toLowerCase())
  }
  
  return categories.reduce((filtered, category) => {
    const hasMatchingChildren = category.childrens?.length > 0 && 
      filterCategories(category.childrens, term).length > 0
    
    if (matchesSearch(category) || hasMatchingChildren) {
      const newCategory = { ...category }
      if (category.childrens?.length) {
        newCategory.childrens = filterCategories(category.childrens, term)
      }
      filtered.push(newCategory)
    }
    return filtered
  }, [])
}

const filteredCategories = computed(() => {
  return filterCategories(props.categories, searchTerm.value)
})

const cleanCategory = (category) => {
  const cleaned = { ...category }
  delete cleaned.childrens
  return cleaned
}

const handleSelect = (value) => {
  let selectedObj = null
  
  if (value) {
    try {
      selectedObj = JSON.parse(value)
    } catch {
      selectedObj = null
    }
  }
  
  emit('update:modelValue', selectedObj)
  emit('change', selectedObj)
  isOpen.value = false
  searchTerm.value = ''
}

const handleClickOutside = (event) => {
  if (!event.target.closest('.category-select-container')) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style>
.category-select-container {
  position: relative;
  width: 100%;
}

.search-input {
  width: 100%;
  padding: 8px;
  margin-bottom: 4px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
}

.search-input:focus {
  outline: none;
  border-color: #4a90e2;
  box-shadow: 0 0 0 2px rgba(74, 144, 226, 0.2);
}

.select-wrapper {
  position: relative;
}

.select-display {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: white;
  cursor: pointer;
  font-size: 14px;
}

.options-container {
  position: absolute;
  width: 100%;
  max-height: 240px;
  margin-top: 4px;
  background-color: white;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  overflow-y: auto;
  z-index: 1000;
}

.option-item {
  padding: 8px;
  cursor: pointer;
}

.option-item:hover {
  background-color: #f5f5f5;
}

.options-container::-webkit-scrollbar {
  width: 6px;
}

.options-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.options-container::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.options-container::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>