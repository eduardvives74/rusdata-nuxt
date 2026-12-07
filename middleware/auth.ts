import { userAuthStore } from '~/store/auth'
import { getPermisos, permisoDeRuta, primeraRutaDisponible, puedeVer } from '~/utils/menuPanel'

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = await userAuthStore()
  const authUserData: any = computed(() => authStore.getAuthData)

  const path = encodeURIComponent(to.path)

  // Si no hay usuario autenticado, redirigir al login
  if (authUserData.value === null) {
    return navigateTo(`/panel/login?r=${path}`)
  }

  // Sin ningún permiso de panel -> no es un usuario del panel
  if (getPermisos(authUserData.value).length === 0) {
    return navigateTo('/mi-cuenta')
  }

  // Permiso exigido por la ruta destino (null = ruta sin permiso, se permite)
  const permiso = permisoDeRuta(to.path)
  if (!puedeVer(authUserData.value, permiso)) {
    // Redirigir a su primera página habilitada (evita bucle si no tiene dashboard)
    const destino = primeraRutaDisponible(authUserData.value) || '/mi-cuenta'
    const sinSlash = (p: string) => (p !== '/' && p.endsWith('/') ? p.slice(0, -1) : p)
    // Safety net: nunca redirigir a la ruta actual (rompe cualquier bucle)
    if (sinSlash(destino) !== sinSlash(to.path)) {
      return navigateTo(destino)
    }
  }
})
