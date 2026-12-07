<template>
  <div class="property-field">
    <label>{{ field.label }}</label>
    
    <!-- Text Input -->
    <input
      v-if="field.type === 'text'"
      v-model="localValue"
      type="text"
      :placeholder="field.placeholder"
      @input="emitUpdate"
    />

    <!-- Textarea -->
    <textarea
      v-else-if="field.type === 'textarea'"
      v-model="localValue"
      :placeholder="field.placeholder"
      rows="4"
      @input="emitUpdate"
    ></textarea>

    <!-- Rich Text Editor -->
    <TiptapEditor
      v-else-if="field.type === 'richtext'"
      v-model="localValue"
      @update:modelValue="emitUpdate"
    />

    <!-- Number Input -->
    <input
      v-else-if="field.type === 'number'"
      v-model.number="localValue"
      type="number"
      :placeholder="field.placeholder"
      @input="emitUpdate"
    />

    <!-- Color Picker -->
    <div v-else-if="field.type === 'color'" class="color-picker">
      <input
        v-model="localValue"
        type="color"
        @input="emitUpdate"
      />
      <input
        v-model="localValue"
        type="text"
        :placeholder="field.placeholder"
        @input="emitUpdate"
        class="color-text"
      />
    </div>

    <!-- URL Input -->
    <input
      v-else-if="field.type === 'url'"
      v-model="localValue"
      type="url"
      :placeholder="field.placeholder"
      @input="emitUpdate"
    />

    <!-- Select Dropdown -->
    <select
      v-else-if="field.type === 'select'"
      v-model="localValue"
      @change="emitUpdate"
    >
      <option
        v-for="option in field.options"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>

    <!-- Toggle Switch -->
    <label v-else-if="field.type === 'toggle'" class="toggle-switch">
      <input
        v-model="localValue"
        type="checkbox"
        @change="emitUpdate"
      />
      <span class="slider"></span>
    </label>

    <!-- Single Image Upload -->
    <DraggableImageGallery
      v-else-if="field.type === 'image'"
      v-model="localValue"
      :multiple="false"
      :apiBase="field.apiBase"
      @update:modelValue="emitUpdate"
    />

    <!-- Gallery (Multiple Images) -->
    <DraggableImageGallery
      v-else-if="field.type === 'gallery'"
      v-model="localValue"
      :multiple="true"
      :apiBase="field.apiBase"
      @update:modelValue="emitUpdate"
    />

    <!-- Layout Configuration -->
    <ThemeBuilderLayoutConfig
      v-else-if="field.type === 'layout'"
      v-model="localValue"
      @update:modelValue="emitUpdate"
    />
  </div>
</template>

<script setup lang="ts">
import type { FieldDefinition } from '~/types/page-builder'

const props = defineProps<{
  field: FieldDefinition
  modelValue: any
}>()

const emit = defineEmits<{
  'update:modelValue': [value: any]
}>()

const localValue = ref(props.modelValue)

watch(() => props.modelValue, (newVal : any) => {
  localValue.value = newVal
}, { deep: true })

const emitUpdate = () => {
  emit('update:modelValue', localValue.value)
}
</script>

<style scoped>
.property-field {
  margin-bottom: 1.5rem;
}

.property-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
  color: #374151;
}

.property-field input[type="text"],
.property-field input[type="url"],
.property-field input[type="number"],
.property-field textarea,
.property-field select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

.property-field textarea {
  resize: vertical;
  font-family: inherit;
}

.color-picker {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.color-picker input[type="color"] {
  width: 60px;
  height: 40px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
}

.color-picker .color-text {
  flex: 1;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #3b82f6;
}

input:checked + .slider:before {
  transform: translateX(26px);
}
</style>