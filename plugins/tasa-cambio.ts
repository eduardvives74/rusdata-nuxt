export default defineNuxtPlugin(async (nuxtApp) => {
  const tasa = useState<number | null>('TasaCambio', () => null);
  if (import.meta.client && nuxtApp.payload.serverRendered) return;

  const { apiBase } = useRuntimeConfig().public;
  const request = useRequestFetch();
  try {
    const config = await request<{ error?: boolean; valores?: { tasa?: number | string } }>(
      apiBase + '/configuracion/tasa-cambio',
    );
    const value = config.error ? NaN : Number(config.valores?.tasa);
    tasa.value = Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    tasa.value = null;
  }
});
