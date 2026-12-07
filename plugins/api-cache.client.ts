import { get, set, del, keys } from "idb-keyval";
import { ttlDe } from "~/utils/apiCachePolicy";

/**
 * App móvil (Capacitor): dos cosas en el mismo punto de intercepción.
 *
 *  1. Rutas relativas -> absolutas. El webview corre en localhost, así que
 *     `$fetch('/api/...')` iría al bundle local en vez de al servidor.
 *  2. Caché en disco (IndexedDB) que crece a medida que el usuario navega.
 *
 * En la web SSR el plugin se desactiva solo (mismo origen), así que no cambia
 * nada de lo que ya funciona.
 *
 * No es un service worker a propósito: en iOS el webview sirve desde el esquema
 * capacitor://, que no es contexto seguro registrable, así que un SW solo
 * andaría en Android.
 *
 * Qué se cachea y por cuánto: utils/apiCachePolicy.ts
 */

const MAX_ENTRADAS = 400;

async function podar() {
  const ks = await keys();
  if (ks.length <= MAX_ENTRADAS) return;
  // ponytail: poda por antigüedad de escritura, O(n) sobre ~400 entradas.
  // Si esto crece a miles, hace falta un índice LRU aparte.
  const conFecha = await Promise.all(
    ks.map(async (k) => ({ k, t: ((await get(k)) as any)?.t ?? 0 }))
  );
  conFecha.sort((a, b) => a.t - b.t);
  const sobran = ks.length - MAX_ENTRADAS + 50;
  await Promise.all(conFecha.slice(0, sobran).map(({ k }) => del(k)));
}

export default defineNuxtPlugin(() => {
  const apiBase = useRuntimeConfig().public.apiBase as string;
  const origen = apiBase?.replace(/\/api\/?$/, "");
  if (!origen || !origen.startsWith("http")) return;
  if (window.location.origin === origen) return; // web SSR: no-op

  const original = globalThis.$fetch;

  const parcheado = (async (req: any, opts: any = {}) => {
    const esApi = typeof req === "string" && req.startsWith("/api");
    const url = esApi ? origen + req : req;
    const metodo = String(opts.method ?? "GET").toUpperCase();

    const ttl = esApi && metodo === "GET" ? ttlDe(req) : 0;
    if (!ttl) return original(url, opts);

    const clave = `api:${req}:${JSON.stringify(opts.query ?? opts.params ?? {})}`;
    const hit = (await get(clave).catch(() => undefined)) as
      | { t: number; v: any }
      | undefined;

    // Fresco: del disco, sin red.
    if (hit && Date.now() - hit.t < ttl) return hit.v;

    // Vencido: red primero. Nunca se sirve precio viejo estando online.
    try {
      const v = await original(url, opts);
      set(clave, { t: Date.now(), v })
        .then(podar)
        .catch(() => {}); // sin await: no bloquear la respuesta
      return v;
    } catch (e) {
      if (hit) return hit.v; // sin red: se sirve lo viejo, la app no muere
      throw e;
    }
  }) as typeof original;

  // $fetch.raw y .create se usan internamente (useFetch, ofetch): preservarlos.
  parcheado.raw = original.raw;
  parcheado.create = original.create;
  globalThis.$fetch = parcheado;
});
