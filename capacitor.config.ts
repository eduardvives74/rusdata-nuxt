import type { CapacitorConfig } from "@capacitor/cli";

// App móvil solo-tienda. El webDir lo genera `bun run build:app`
// (BUILD_TARGET=app -> Nuxt SPA sin panel). Ver docs/plan-app-movil.md
const config: CapacitorConfig = {
  // Tiene que coincidir con el paquete registrado en Google Play Console.
  // Una vez publicado no se puede cambiar nunca más.
  appId: "com.xercom",
  appName: "Xercom",
  webDir: ".output/public",

  android: {
    // La app solo habla https con xercom.com.pe; nada de cleartext.
    allowMixedContent: false,
  },

  // ponytail: sin `server.androidScheme` a propósito — el default de Capacitor 8
  // es https, así que el origen del webview es https://localhost en Android y
  // capacitor://localhost en iOS. Esos son los dos origenes que tiene que
  // aceptar el CORS del servidor (Fase 3).
};

export default config;
