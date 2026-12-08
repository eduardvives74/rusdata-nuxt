
import axios from 'axios';

export default defineEventHandler(async (event) => {
  const { ruc } = getQuery(event);
  if (typeof ruc !== 'string' || !/^\d{11}$/.test(ruc)) {
    throw createError({ statusCode: 400, statusMessage: 'El RUC debe tener 11 dígitos' });
  }
  const { rucKey } = useRuntimeConfig(event);
  if (!rucKey) {
    throw createError({ statusCode: 503, statusMessage: 'Consulta RUC no configurada' });
  }

  try {
    const response = await axios.get('https://api.decolecta.com/v1/sunat/ruc/full', {
      params: { numero: ruc },
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${rucKey}`,
      },
      timeout: 10000,
    });

    return {
      error: false,
      message: "Datos Obtenidos correctamente",
      resultado: response.data,
    };
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'No se pudo consultar el RUC' });
  }
});
