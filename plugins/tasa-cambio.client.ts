
import axios from "axios";

export default defineNuxtPlugin(async () => {
  const config = useRuntimeConfig();
  const TasaCambio = useState('TasaCambio', () => 3.926);

  try {
    const response: any = await axios(
      `${config.public.apiBase}/configuracion/tasa-cambio`,
      {
        method: "GET",
      }
    );

    if (!response.data.error && response.data.valores?.tasa) {
      TasaCambio.value = response.data.valores.tasa;
      console.log('Tasa de cambio actualizada:', TasaCambio.value);
    }

  } catch (error) {
    console.error('Error fetching tasa de cambio:', error);
    // Mantener el valor por defecto
  }
});