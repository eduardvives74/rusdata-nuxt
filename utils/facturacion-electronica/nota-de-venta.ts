import axios from "axios";

export const crearNotaDeVenta = async ( data : any ) => {

  const config = useRuntimeConfig();

  const dataCotizacion = {
    monedaCotizacion: data.monedaCotizacion,
    informacionCliente: data.informacionCliente,
    documentosCondiciones: data.documentosCondiciones,
    tasaCambio: data.tasaCambio,
    productosCotizacion: data.productosCotizacion,
    montoTotal: data.montoTotal,
    subTotal: data.subTotal,
    IGV: data.IGV,
    documento: null
  }

  const response: any = await axios(`${config.public.apiBase}/cotizaciones`, {
    method: "POST",
    data: dataCotizacion,
  });

  return response.data;
}