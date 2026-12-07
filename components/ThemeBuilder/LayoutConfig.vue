<template>
  <div class="layout-config">
    <div class="layout-preview">
      <div class="device-tabs">
        <button
          v-for="device in devices"
          :key="device.key"
          :class="['device-tab', { active: activeDevice === device.key }]"
          @click="activeDevice = device.key"
        >
          <i :class="device.icon"></i>
          {{ device.label }}
        </button>
      </div>

      <div class="columns-selector">
        <label>Columnas en {{ devices.find((d : any) => d.key === activeDevice)?.label }}</label>
        <div class="columns-grid">
          <button
            v-for="col in [1, 2, 3, 4, 6, 12]"
            :key="col"
            :class="['column-option', { active: localLayout[activeDevice] === col }]"
            @click="updateColumns(col)"
          >
            <div class="column-preview">
              <div
                v-for="i in col"
                :key="i"
                class="column-bar"
                :style="{ width: `${100 / col}%` }"
              ></div>
            </div>
            <span>{{ col }}</span>
          </button>
        </div>
      </div>

      <div class="layout-summary">
        <div class="summary-item">
          <i class="fas fa-desktop"></i>
          <span>Desktop: {{ localLayout.desktop }} columnas</span>
        </div>
        <div class="summary-item">
          <i class="fas fa-tablet-alt"></i>
          <span>Tablet: {{ localLayout.tablet }} columnas</span>
        </div>
        <div class="summary-item">
          <i class="fas fa-mobile-alt"></i>
          <span>Móvil: {{ localLayout.mobile }} columnas</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LayoutConfig } from '~/types/page-builder'

const props = defineProps<{
  modelValue: LayoutConfig
}>()

const emit = defineEmits<{
  'update:modelValue': [value: LayoutConfig]
}>()

const devices = [
  { key: 'desktop', label: 'Desktop', icon: 'fas fa-desktop' },
  { key: 'tablet', label: 'Tablet', icon: 'fas fa-tablet-alt' },
  { key: 'mobile', label: 'Móvil', icon: 'fas fa-mobile-alt' }
]

const activeDevice = ref<'desktop' | 'tablet' | 'mobile'>('desktop')

const localLayout = ref<LayoutConfig>({
  desktop: props.modelValue?.desktop || 1,
  tablet: props.modelValue?.tablet || 1,
  mobile: props.modelValue?.mobile || 1
})

watch(() => props.modelValue, (newVal : any) => {
  if (newVal) {
    localLayout.value = { ...newVal }
  }
}, { deep: true })

const updateColumns = (columns: number) => {
  localLayout.value[activeDevice.value] = columns
  emit('update:modelValue', { ...localLayout.value })
}
</script>

<style scoped>
.layout-config {
  padding: 1rem;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.device-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
}

.device-tab {
  padding: 0.75rem 1rem;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  color: #6b7280;
  font-size: 0.875rem;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: -2px;
}

.device-tab:hover {
  color: #3b82f6;
}

.device-tab.active {
  color: #3b82f6;
  border-bottom-color: #3b82f6;
  font-weight: 600;
}

.columns-selector label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: #374151;
}

.columns-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.column-option {
  padding: 1rem;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.column-option:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

.column-option.active {
  border-color: #3b82f6;
  background: #eff6ff;
}

.column-preview {
  display: flex;
  gap: 2px;
  width: 100%;
  height: 30px;
}

.column-bar {
  background: #3b82f6;
  border-radius: 2px;
}

.column-option span {
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
}

.layout-summary {
  background: white;
  padding: 1rem;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  color: #374151;
}

.summary-item i {
  color: #3b82f6;
  width: 20px;
}
</style>