<!-- components/RecursiveOptions.vue -->
<template>
  <template v-for="category in categories" :key="category._id">
    <!-- Current category -->
    <div 
      class="option-item"
      :class="{ 'selected': category._id === selectedId }"
      @click="$emit('select', stringifyValue(category))"
    >
      {{ indent.repeat(level) }} └─ {{ category.nombre }}
    </div>
    
    <!-- Recursively render children if they exist -->
    <PanelSelectCategoriasAnidadasRecursiveOptions
      v-if="category.childrens && category.childrens.length > 0"
      :categories="category.childrens"
      :level="level + 1"
      :selected-id="selectedId"
      @select="$emit('select', $event)"
    />
  </template>
</template>

<script setup>
const props = defineProps({
  categories: {
    type: Array,
    required: true
  },
  level: {
    type: Number,
    default: 0
  },
  selectedId: {
    type: String,
    default: ''
  }
})

defineEmits(['select'])

const indent = '\u00A0\u00A0\u00A0\u00A0'

const cleanCategory = (category) => {
  const cleaned = { ...category }
  delete cleaned.childrens
  return cleaned
}

const stringifyValue = (category) => {
  if (!category) return ''
  return JSON.stringify(cleanCategory(category))
}
</script>

<style scoped>
.option-item {
  padding: 8px;
  cursor: pointer;
  white-space: pre;
  font-size: 14px;
}

.option-item:hover {
  background-color: #f5f5f5;
}

.option-item.selected {
  background-color: #e6f7ff;
}
</style>