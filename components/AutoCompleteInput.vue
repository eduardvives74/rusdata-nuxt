<template>
  <div class="relative w-full">
    <input
      ref="inputRef"
      :value="localValue"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @keydown.enter="handleEnter"
      type="text"
      :placeholder="placeholder"
    />
    
    <ul
      v-if="showSuggestions && filteredHistory.length > 0"
      class="input-suggestions"
    >
      <li
        v-for="(item, index) in filteredHistory"
        :key="index"
        @mousedown.prevent="selectSuggestion(item)"
      >
        {{ item }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    required: true
  },
  placeholder: {
    type: String,
    default: 'Type something...'
  },
  storageKey: {
    type: String,
    default: 'autocomplete-history'
  },
  maxHistory: {
    type: Number,
    default: 10
  }
})

const emit = defineEmits(['update:modelValue'])

// State
const inputRef = ref(null)
const history = ref([])
const showSuggestions = ref(false)
const localValue = ref(props.modelValue)

// Create unique storage key combining base key and id
const STORAGE_KEY = `${props.storageKey}`

// Computed properties
const filteredHistory = computed(() => {
  if (!localValue.value) return history.value
  const searchTerm = localValue.value.toLowerCase()
  return history.value.filter(item => 
    item.toLowerCase().includes(searchTerm)
  )
})

// Methods
const handleInput = (event) => {
  const newValue = event.target.value
  localValue.value = newValue
  emit('update:modelValue', newValue)
}

const handleFocus = () => {
  showSuggestions.value = true
  loadHistory()
}

const handleBlur = () => {
  setTimeout(() => {
    if (localValue.value?.trim()) {
      saveToHistory(localValue.value)
    }
    showSuggestions.value = false
  }, 100)
}

const handleEnter = () => {
  if (localValue.value?.trim()) {
    saveToHistory(localValue.value)
  }
  showSuggestions.value = false
}

const selectSuggestion = (value) => {
  if (!value) return
  
  localValue.value = value
  emit('update:modelValue', value)
  saveToHistory(value)
  showSuggestions.value = false
}

const saveToHistory = (value) => {
  if (!value?.trim()) return
  
  try {
    // Remove existing entry if present
    const newHistory = history.value.filter(item => item !== value)
    // Add new value at the beginning
    newHistory.unshift(value)
    // Limit to maxHistory items
    history.value = newHistory.slice(0, props.maxHistory)
    // Save to localStorage with unique key
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value))
  } catch (error) {
    console.error('Failed to save to localStorage:', error)
  }
}

const loadHistory = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsedHistory = JSON.parse(saved)
      history.value = parsedHistory.slice(0, props.maxHistory)
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error)
  }
}

// Watch for maxHistory changes and trim if necessary
watch(() => props.maxHistory, (newMax) => {
  if (history.value.length > newMax) {
    history.value = history.value.slice(0, newMax)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value))
  }
})

// Watch for modelValue changes from parent
watch(() => props.modelValue, (newValue) => {
  localValue.value = newValue
})

// Initialize
onMounted(() => {
  loadHistory()
})
</script>

<style lang="scss" scoped>
.relative {
  position: relative;
}
.input-suggestions {
  position: absolute;
  top: calc(100% + 10px);
  z-index: 10;
  width: fit-content;
  margin-top: 1px;
  background-color: white;
  border-radius: 10px;
  padding: 0;
  margin: 0;
  list-style: none;
  box-shadow: 0 0 20px 0 rgba(0, 0, 0, 0.2);
  li {
    margin: 0;
    padding: 10px 20px;
    cursor: pointer;
    &:hover {
      background-color: #f0f0f0;
    }
    &::first-child {
      padding-top: 20px;
    }
    &:last-child {
      padding-bottom: 20px;
    }
  }
}
</style>
