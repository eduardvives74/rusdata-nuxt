import axios from "axios";

export const generarBoleta = async ( data : any) => {

  const config = useRuntimeConfig();
  let tDocumento = 0;

  const responseData = {
    documento: null,
    error: false,
    message: ''
  }

  switch (data.informacionCliente.tipoDocumento.tipo) {
    case "dni":
      tDocumento = 1;
      break;
    case "ruc":
      responseData.message = "No se emite boleta con RUC."
      responseData.error = true
      break;
    case "ce":
      tDocumento = 4;
      break;
    default:
      break;
  }

  if (data.informacionCliente.documento === "") {
    responseData.message = "No se ha ingresado el número de documento."
    responseData.error = true
  }

  if (data.productosCotizacion.length <= 0) {
    responseData.message = "No se ha agregado ningun producto."
    responseData.error = true;
  }

  const datosBoleta: any = {
    serie: data.seriesFacturacion.boletas,
    tipoOperacion: "0101",
    items: [],
    montoTotalImpuestos: data.IGV,
    totalVentaGravada: data.subTotal,
    sumatoriaIgv: data.IGV,
    totalValorVenta: data.subTotal,
    totalPrecioVenta: data.montoTotal,
    importeTotal: data.montoTotal,
    tipoMoneda: data.monedaCotizacion.value === "S" ? "PEN" : "USD",
    receptor: {
      tipo: tDocumento,
      nro: data.informacionCliente.documento,
      razonSocial: data.informacionCliente.nombre,
    },
  };

  data.productosCotizacion.forEach((producto: any) => {
    datosBoleta.items.push({
      unidadMedidaCantidad: "NIU",
      cantidad: producto.cantidad,
      descripcion: producto.nombre,
      valorUnitario: producto.precio_unitario / 1.18,
      precioVentaUnitario: producto.precio_unitario,
      tipoPrecioVentaUnitario: "01",
      montoTotalImpuestosItem:
        (producto.precio_unitario - producto.precio_unitario / 1.18) * producto.cantidad,
      baseAfectacionIgv: (producto.precio_unitario / 1.18) * producto.cantidad,
      montoAfectacionIgv:
        (producto.precio_unitario - producto.precio_unitario / 1.18) * producto.cantidad,
      porcentajeImpuesto: 18,
      tipoAfectacionIgv: "10",
      codigoTributo: "1000",
      valorVenta: (producto.precio_unitario / 1.18) * producto.cantidad,
    });
  });
  
  if (!responseData.error) {
    const response = await axios(`${config.public.apiBase}/facturacion/boleta`, {
      method: "POST",
      data: datosBoleta,
    });

    if (response.status === 200) {
      responseData.documento = response.data.resultado
      responseData.message = response.data.message
      responseData.error = response.data.error
    } else {
      responseData.message = 'Algo ha salido mal, intente nuevamente.'
      responseData.error = true
    }
    
  }

  return responseData
};