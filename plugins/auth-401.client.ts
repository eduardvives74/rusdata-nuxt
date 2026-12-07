// 401 en $fetch/useFetch -> sesionExpirada. Envuelve el $fetch vigente: en la app
// ya viene parcheado por api-cache.client.ts (corre antes, orden alfabético).
// Con `ignoreResponseError` (login) no hay throw, así que no redirige.
export default defineNuxtPlugin((nuxtApp) => {
  const original = globalThis.$fetch;

  const envuelto = ((req: any, opts?: any) =>
    original(req, opts).catch((e: any) => {
      if (e?.response?.status === 401) sesionExpirada(nuxtApp);
      throw e;
    })) as typeof original;

  envuelto.raw = original.raw;
  envuelto.create = original.create;
  globalThis.$fetch = envuelto;
});
