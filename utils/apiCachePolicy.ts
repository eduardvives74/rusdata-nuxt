/**
 * Qué se puede cachear en el dispositivo y por cuánto tiempo (app móvil).
 *
 * Módulo puro a propósito: sin globales de Nuxt, para poder testearlo con
 * `bun test test/api-cache.test.ts`. Acá viven decisiones de negocio (precio,
 * stock), no detalles de implementación.
 */

// TTL por familia de endpoint. Lo que NO está acá no se cachea nunca.
// ponytail: prefijos, no regex. Si un endpoint necesita reglas más finas,
// entonces merece su propia entrada.
export const TTL_CACHE: [string, number][] = [
  ["/api/menu", 24 * 3600_000], // navegación: casi nunca cambia
  ["/api/productos/categorias", 24 * 3600_000],
  ["/api/atributo", 24 * 3600_000],
  ["/api/ubigeo", 24 * 3600_000],
  ["/api/configuracion/slider", 6 * 3600_000],
  ["/api/pages", 6 * 3600_000],
  ["/api/productos", 10 * 60_000], // corto: acá viven precio y stock
];

// Nunca se cachean, ni como respaldo offline. Datos de sesión, de dinero o
// que cambian por acción del usuario.
export const NO_CACHEAR = [
  "/api/login",
  "/api/pedidos",
  "/api/cotizaciones",
  "/api/stock",
  "/api/facturacion",
  "/api/usuarios",
  "/api/roles",
  "/api/upload",
  "/api/metricas",
  "/api/graficas",
  "/api/actividad",
  "/api/cliente",
  "/api/consulta-documento",
];

/** ms que puede vivir en disco esta ruta. 0 = no cachear. */
export function ttlDe(ruta: string): number {
  if (NO_CACHEAR.some((p) => ruta.startsWith(p))) return 0;
  // El prefijo más largo gana: /api/productos/categorias (24h) tiene que
  // ganarle a /api/productos (10min), sin depender del orden de la tabla.
  let mejor = 0;
  let largo = -1;
  for (const [prefijo, ttl] of TTL_CACHE) {
    if (ruta.startsWith(prefijo) && prefijo.length > largo) {
      largo = prefijo.length;
      mejor = ttl;
    }
  }
  return mejor;
}
