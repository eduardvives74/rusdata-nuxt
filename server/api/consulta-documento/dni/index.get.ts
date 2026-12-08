
import axios from 'axios';

export default defineEventHandler(async (event) => {
  const { dni } = getQuery(event);
  if (typeof dni !== 'string' || !/^\d{8}$/.test(dni)) {
    throw createError({ statusCode: 400, statusMessage: 'El DNI debe tener 8 dígitos' });
  }
  const { rucKey } = useRuntimeConfig(event);
  if (!rucKey) {
    throw createError({ statusCode: 503, statusMessage: 'Consulta DNI no configurada' });
  }

  try {
    const response = await axios.get('https://api.decolecta.com/v1/reniec/dni', {
      params: { numero: dni },
      headers: {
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
    throw createError({ statusCode: 502, statusMessage: 'No se pudo consultar el DNI' });
  }
});
