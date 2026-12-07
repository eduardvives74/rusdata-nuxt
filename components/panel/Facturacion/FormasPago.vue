<template>
  <div class="panel-facturacion-pagos">
    <button
      v-for="(opt, idx) in opciones"
      :key="idx"
      type="button"
      :class="['pago-btn', { active: opt.label === modelValue }]"
      @click="seleccionar(opt.label)"
    >
      <i :class="opt.icon" aria-hidden="true"></i>
      <span class="label">{{ opt.label }}</span>
    </button>
  </div>
</template>

<script lang="ts" setup>
// v-model support
const props = defineProps<{
  modelValue?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

// Opciones de forma de pago con iconos (Font Awesome 5)
const opciones = [
  { label: 'Yape',             icon: 'fas fa-mobile-alt' },
  { label: 'Plin',             icon: 'fas fa-mobile-alt' },
  { label: 'A crédito',        icon: 'fas fa-file-invoice-dollar' },
  { label: 'T. Débito',        icon: 'fas fa-credit-card' },
  { label: 'Efectivo',         icon: 'fas fa-money-bill-wave' },
  { label: 'T. Cédito',        icon: 'fas fa-credit-card' }, // Texto según lo solicitado
  { label: 'Déposito Cuenta',  icon: 'fas fa-university' },
  { label: 'Trans. Fondos',    icon: 'fas fa-exchange-alt' },
]

const seleccionar = (valor: string) => {
  emit('update:modelValue', valor)
}
</script>

<style lang="scss" scoped>
.panel-facturacion-pagos {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  padding: 0 1rem 1rem;
}

@media (max-width: 768px) {
  .panel-facturacion-pagos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.pago-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.75rem 0.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: #fff;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  text-align: center;
  color: black;
}

.pago-btn i {
  font-size: 1.25rem;
}

.pago-btn .label {
  font-size: 0.9rem;
  font-weight: 600;
}

.pago-btn:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.pago-btn.active {
  border-color: $primary;
  background: rgba($color: $primary, $alpha: 0.20);
  color: $primary;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>