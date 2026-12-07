import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";

/**
 * Botón atrás de Android. Sin esto, el primer "atrás" cierra la app desde
 * cualquier pantalla.
 */
export default defineNuxtPlugin(() => {
  if (!Capacitor.isNativePlatform()) return;

  const router = useRouter();
  App.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack) router.back();
    else App.exitApp();
  });
});
