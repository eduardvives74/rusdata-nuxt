import { defineStore, createPinia, setActivePinia } from 'pinia'
const pinia = createPinia()

export default { store: setActivePinia(pinia) }
export const userAuthStore = defineStore('userAuth', {
  state: (): any => ({
    authUserData: null,
  }),
  getters: {
    getAuthData: (state) => {
      const authData = useCookie('authData')
      state.authUserData  = authData.value !== undefined ? authData.value : null
      return state.authUserData
    },
  },
  actions: {
    setAuthData(value: object) {
      this.authUserData = value
    },
    removeAuthData() {
      const authData = useCookie('authData')
      authData.value = null
      this.authUserData = null
    }
  },
})