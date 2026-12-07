<template>
  <span 
    :class="badgeClasses" 
    :style="customStyles"
    v-bind="$attrs"
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// Definir tipos para las props
interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark'
  backgroundColor?: string
  textColor?: string
  size?: 'small' | 'medium' | 'large'
  rounded?: boolean
  outline?: boolean
}

// Definir props con valores por defecto
const props = withDefaults(defineProps<BadgeProps>(), {
  variant: 'primary',
  textColor: 'white',
  size: 'medium',
  rounded: true,
  outline: false
})

// Función para generar un color de borde más oscuro
const getDarkerBorder = (bgColor: string): string => {
  if (!bgColor) return ''
  
  // Si es un color hex
  if (bgColor.startsWith('#')) {
    const hex = bgColor.replace('#', '')
    const r = parseInt(hex.substr(0, 2), 16)
    const g = parseInt(hex.substr(2, 2), 16)
    const b = parseInt(hex.substr(4, 2), 16)
    
    // Hacer el color 20% más oscuro
    const darkerR = Math.floor(r * 0.8)
    const darkerG = Math.floor(g * 0.8)
    const darkerB = Math.floor(b * 0.8)
    
    return `#${darkerR.toString(16).padStart(2, '0')}${darkerG.toString(16).padStart(2, '0')}${darkerB.toString(16).padStart(2, '0')}`
  }
  
  // Para RGB, usar filter CSS como fallback
  return bgColor
}

// Computed para las clases CSS
const badgeClasses = computed(() => [
  'badge',
  `badge-${props.variant}`,
  `badge-${props.size}`,
  {
    'badge-rounded': props.rounded,
    'badge-outline': props.outline
  }
])

// Computed para estilos personalizados
const customStyles = computed(() => {
  if (props.backgroundColor) {
    return {
      backgroundColor: props.backgroundColor,
      color: props.textColor,
      borderColor: getDarkerBorder(props.backgroundColor),
      border: `1px solid ${getDarkerBorder(props.backgroundColor)}`
    }
  }
  
  return props.textColor !== 'white' ? { color: props.textColor } : {}
})
</script>

<style lang="scss" scoped>
.badge {
  display: inline-block;
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  vertical-align: baseline;
  border: 1px solid transparent;
  transition: all 0.15s ease-in-out;
}

/* Tamaños */
.badge-small {
  padding: 0.25rem 0.5rem;
  font-size: 0.65rem;
}

.badge-medium {
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
}

.badge-large {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

/* Bordes redondeados */
.badge-rounded {
  border-radius: 0.375rem;
}

/* Variantes de colores */
.badge-primary {
  background-color: $primary;
  color: white;
  border-color:  #0056b3;
}

.badge-secondary {
  background-color: #6c757d;
  color: white;
  border-color: #545b62;
}

.badge-success { 
  background-color: #28a745;
  color: white;
  border-color: #1e7e34;
}

.badge-danger {
  background-color: #dc3545;
  color: white;
  border-color: #bd2130;
}

.badge-warning {
  background-color: #ffc107;
  color: #212529;
  border-color: #d39e00;
}

.badge-info {
  background-color: #17a2b8;
  color: white;
  border-color: #117a8b;
}

.badge-light {
  background-color: #f8f9fa;
  color: #212529;
  border-color: #dee2e6;
}

.badge-dark {
  background-color: #343a40;
  color: white;
  border-color: #1d2124;
}

/* Hover effects */
.badge:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Variantes outline */
.badge-outline {
  background-color: transparent !important;
}

.badge-outline.badge-primary {
  color: $primary;
  border-color: $primary;
}

.badge-outline.badge-secondary {
  color: #6c757d;
  border-color: #6c757d;
}

.badge-outline.badge-success {
  color: #28a745;
  border-color: #28a745;
}

.badge-outline.badge-danger {
  color: #dc3545;
  border-color: #dc3545;
}

.badge-outline.badge-warning {
  color: #ffc107;
  border-color: #ffc107;
}

.badge-outline.badge-info {
  color: #17a2b8;
  border-color: #17a2b8;
}

.badge-outline.badge-light {
  color: #f8f9fa;
  border-color: #f8f9fa;
}

.badge-outline.badge-dark {
  color: #343a40;
  border-color: #343a40;
}
</style>