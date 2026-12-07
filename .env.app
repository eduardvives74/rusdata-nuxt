# Build de la app móvil (Capacitor): bun run build:app
# Sin secretos: la app solo consume la API pública de producción.
# `--dotenv .env.app` reemplaza a .env, no lo complementa.

BUILD_TARGET=app
ENVMODE=PROD

# Alimenta public.apiBase y el baseURL del proveedor de imágenes.
# Tiene que ser el dominio de produccion: la app no tiene servidor propio.
BASE_URL=
