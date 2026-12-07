import axios from "axios";
import { useRuntimeConfig } from "nuxt/app";
import { construirFactura } from "./payload-factura";

export const generarFactura = async (data: any) => {
  const config = useRuntimeConfig();
  const { datosFactura, ...responseData } = construirFactura(data);

  if (!responseData.error) {
    const response = await axios(`${config.public.apiBase}/facturacion/factura`, {
      method: 'POST',
      data: datosFactura,
    });
    responseData.documento = response.data.resultado;
    responseData.message = response.data.message;
    responseData.error = response.data.error;
  }

  return responseData;
};
