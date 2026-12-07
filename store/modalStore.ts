
import { defineStore } from 'pinia'
// import { markRaw } from 'vue'

export const useModalStore = defineStore('modal', {
  state: () => ({
    isOpen: false,
    component: null,
    props: {}
  }),
  
  actions: {
    openModal(component : any, props = {}) {
      // Marcar el componente como raw para evitar que Vue lo haga reactivo
      this.component = markRaw(component)
      
      // Limpiar props anteriores
      this.props = {}
      
      // Asignar nuevos props
      this.props = { ...props }
      
      console.log('Modal abierto con props:', JSON.stringify(this.props))
      
      // Abrir el modal
      this.isOpen = true
    },
    
    // Método específico para abrir la página de cotización en un modal
    openCotizacionModal(cotizacionId : string) {
      console.log('Abriendo cotización en modal, ID:', cotizacionId)
      
      // Importar dinámicamente el componente de la página de cotización
      import('~/pages/panel/cotizacion/[id].vue')
        .then(module => {
          const CotizacionPage = module.default
          
          // Configurar el componente y props explícitamente
          this.component = markRaw(CotizacionPage)
          
          // Limpiar props anteriores
          this.props = {}
          
          // IMPORTANTE: Asignar el ID explícitamente como prop
          // La página espera 'id' como prop para reemplazar el parámetro de ruta
          this.props = {
            id: cotizacionId,
            // Puedes añadir más props si son necesarias
            fromModal: true // flag opcional para indicar que viene de un modal
          }
          
          console.log('Cotización component cargado, props:', JSON.stringify(this.props))
          
          // Abrir el modal
          this.isOpen = true
        })
        .catch(error => {
          console.error('Error al cargar página de cotización:', error)
        })
    },
    
    closeModal() {
      this.isOpen = false
    }
  }
})
