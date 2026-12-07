<template>
  <Transition name="modal">
    <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <button class="modal-close" @click="closeModal">×</button>
        <div class="modal-content">
          <!-- Debug info para desarrollo -->
          <div v-if="debug" class="debug-info">
            <p>Debug: isOpen = {{ isModalOpen }}</p>
            <p>Debug: component = {{ !!modalComponent }}</p>
            <p>Debug: ID pasado = {{ modalProps.id }}</p>
          </div>
          
          <!-- Renderizar el componente de la página con las props -->
          <component 
            v-if="modalComponent" 
            :is="modalComponent" 
            v-bind="modalProps"
          />
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useModalStore } from '~/store/modalStore'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

// Usar storeToRefs para mantener la reactividad de las propiedades
const store = useModalStore()
const { isOpen: isModalOpen, component: modalComponent, props: modalProps } = storeToRefs(store)

// Flag para mostrar información de depuración (desactivar en producción)
const debug = ref(false)

// Método para cerrar el modal
const closeModal = () => store.closeModal()
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.modal-container {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  width: 90%;
  max-width: 1200px; /* Ajustar según el contenido esperado */
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.modal-close {
  position: absolute;
  top: 10px;
  right: 10px;
  border: none;
  background: none;
  font-size: 24px;
  cursor: pointer;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.debug-info {
  margin-bottom: 15px;
  padding: 8px;
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
}
</style>