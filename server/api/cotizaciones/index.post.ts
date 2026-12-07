import { Cotizaciones } from "../../dbModels";

interface IRequestBody {
  id?: String;
  monedaCotizacion: any;
  informacionCliente: any;
  documentosCondiciones: any;
  tasaCambio: Number;
  productosCotizacion: any;
  montoTotal: Number;
  subTotal: Number;
  IGV: Number;
  seriesFacturacion: any;
  documento: Object;
  datosOrdenCompra: any;
  dataGuiaRemision?: any;
}

export default defineEventHandler(async (event) => {
  const {
    id,
    monedaCotizacion,
    informacionCliente,
    documentosCondiciones,
    tasaCambio,
    productosCotizacion,
    montoTotal,
    subTotal,
    IGV,
    seriesFacturacion,
    documento,
    datosOrdenCompra,
    dataGuiaRemision,
  } = await readBody<IRequestBody>(event);

  if (informacionCliente.documento === "") {
    return {
      error: true,
      message: "Por favor ingrese el número de documento.",
    };
  }

  if (informacionCliente.nombre === "") {
    return {
      error: true,
      message: "Por favor ingrese el número de nombre.",
    };
  }
  if (informacionCliente.direccion === "") {
    return {
      error: true,
      message: "Por favor ingrese la direccion.",
    };
  }
  if (informacionCliente.correo === "") {
    return {
      error: true,
      message: "Por favor ingrese el correo.",
    };
  }
  if (informacionCliente.telefono === "") {
    return {
      error: true,
      message: "Por favor ingrese el número de teléfono.",
    };
  }

  try {
    // Generar objeto documento si es PROFORMA
    let documentoFinal = documento;

    const configData: any =
      id !== undefined
        ? await Cotizaciones.findOne({
            _id: id,
          })
        : false;

    if (configData) {
      const data: any = await Cotizaciones.findOneAndUpdate(
        { _id: id },
        {
          monedaCotizacion,
          informacionCliente,
          documentosCondiciones,
          tasaCambio,
          productosCotizacion,
          montoTotal,
          subTotal,
          IGV,
          documento: documentoFinal,
          datosOrdenCompra,
          dataGuiaRemision,
        }
      );
      await registrarActividad(event, { accion: "editar", entidad: "cotizacion", entidadId: id, entidadNombre: `${documentosCondiciones?.documento || "Documento"} - ${informacionCliente?.nombre || ""}`.trim() });

      return {
        error: false,
        message: "Se ha actualizado la cotización correctamente.",
        data,
      };
    } else {
      const SERIES_MAP : any = {
        PROFORMA: "proformas",
        "ORDEN DE COMPRA": "order_compra",
        "NOTA DE VENTA": "nota_venta",
      };

      if (documentosCondiciones.documento in SERIES_MAP) {
        const serieKey = SERIES_MAP[documentosCondiciones.documento];
        const serieDoc = seriesFacturacion[serieKey];

        const ultimoDocumento: any = await Cotizaciones.findOne({
          "documentosCondiciones.documento": documentosCondiciones.documento,
          "documento.serie": serieDoc,
        }).sort({ "documento.numero": -1 });

        const siguienteNumero = ultimoDocumento
          ? ultimoDocumento.documento.numero + 1
          : 1;

        documentoFinal = {
          serie: serieDoc,
          numero: siguienteNumero,
          tipoComprobantePolite: documentosCondiciones.documento,
        };
      }

      const data: any = await Cotizaciones.create({
        monedaCotizacion,
        informacionCliente,
        documentosCondiciones,
        tasaCambio,
        productosCotizacion,
        montoTotal,
        subTotal,
        IGV,
        datosOrdenCompra,
        dataGuiaRemision,
        documento: documentoFinal,
      });
      await registrarActividad(event, { accion: "crear", entidad: "cotizacion", entidadId: data?._id, entidadNombre: `${documentosCondiciones?.documento || "Documento"} - ${informacionCliente?.nombre || ""}`.trim() });

      return {
        error: false,
        message: "Se ha generado el documento correctamente.",
        data,
      };
    }
  } catch (err) {
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
      err,
    };
  }
});
