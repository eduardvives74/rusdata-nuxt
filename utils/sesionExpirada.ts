import type { NuxtApp } from "#app";
import { userAuthStore } from "~/store/auth";

// 401 de /api: no hay sesión en el servidor (o caducó). Se borra authData (solo
// UI) y se manda al login del panel; en la tienda solo se saca de /mi-cuenta.
// Se usa desde los interceptores de axios y $fetch (solo cliente).
let redirigiendo = false;

export function sesionExpirada(nuxtApp: NuxtApp) {
  if (import.meta.server || redirigiendo) return;
  const ruta = nuxtApp.$router.currentRoute.value;
  nuxtApp.runWithContext(() => userAuthStore().removeAuthData());

  if (ruta.path.startsWith("/panel")) {
    if (ruta.path.startsWith("/panel/login")) return; // sin bucles
    redirigiendo = true;
    window.location.assign("/panel/login?r=" + encodeURIComponent(ruta.fullPath));
  } else if (ruta.path.startsWith("/mi-cuenta")) {
    redirigiendo = true;
    window.location.assign("/");
  }
}
