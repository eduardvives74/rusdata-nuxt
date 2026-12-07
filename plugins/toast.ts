import { defineNuxtPlugin } from '#app'
import { useToast } from '~/composables/useToast'
import 'sweetalert2/dist/sweetalert2.min.css'

export default defineNuxtPlugin(() => {
  return {
    provide: {
      toast: useToast()
    }
  }
})