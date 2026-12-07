import axios from "axios";

export const generarGuiaRemision = async (data: any) => {
  const config = useRuntimeConfig();

  const responseData = {
    documento: null,
    error: false,
    message: "",
  };

  const documentosValidos = [
    { value: 1, nombre: "DNI", tipo: "dni" },
    {
      value: 6,
      nombre: "RUC",
      tipo: "ruc",
    },
    {
      value: 4,
      nombre: "Carnet de Extranjeria",
      tipo: "ce",
    },
    {
      value: 0,
      nombre: "Otro",
      tipo: "otro",
    },
  ];

  const tipoReceptor = documentosValidos.find(
    (doc) => doc.tipo === data.informacionCliente.tipoDocumento.tipo
  )?.value;

  const modalidadTraslado =
    data.dataGuiaRemision.informacionTransportista.modalidadTraslado ===
    "Transporte Publico"
      ? "01"
      : "02";

  const ubigeoLlegadaNum = parseInt(data.dataGuiaRemision.ubigeoLlegada.ubigeo)
  if (!ubigeoLlegadaNum || isNaN(ubigeoLlegadaNum)) {
    return { documento: null, error: true, message: "Debe seleccionar el ubigeo de llegada" }
  }

  const datosGuiaRemision: any = {
    serie: data.seriesFacturacion.guia_remision,
    tipoDocumentoGuia: "09",
    motivoTraslado:
      data.dataGuiaRemision.informacionTransportista.motivoTraslado.value,
    pesoBrutoTotal: data.dataGuiaRemision.informacionTransportista.carga,
    unidadPesoBruto: "KGM",
    modalidadTraslado: modalidadTraslado,
    fechaInicioTraslado:
      data.dataGuiaRemision.informacionTransportista.fechaTraslado,
    ubigeoLlegada: ubigeoLlegadaNum,
    direccionLlegada: data.dataGuiaRemision.direccionLlegada,
    ubigeoPartida: parseInt(data.dataGuiaRemision.ubigeoSalida.ubigeo),
    direccionPartida: data.dataGuiaRemision.direccionSalida,
    adicional: null,
    receptor: {
      tipo: tipoReceptor,
      nro: data.informacionCliente.documento,
    },
    items: [],
  };

  if (modalidadTraslado === "01") {
    datosGuiaRemision.adicional = {
      observaciones:
        data.dataGuiaRemision.informacionTransportista.informacionAdicional,
      numeroRucTransportista:
        data.dataGuiaRemision.informacionTransportista.rucTransportista,
      tipoDocumentoTransportista:
        data.dataGuiaRemision.informacionTransportista.documentoTransportista
          .value,
      denominacionTransportista:
        data.dataGuiaRemision.informacionTransportista.razonSocialTransportista,
    };
  } else {
    datosGuiaRemision.adicional = {
      observaciones:
        data.dataGuiaRemision.informacionTransportista.informacionAdicional,
      numeroPlacaVehiculo:
        data.dataGuiaRemision.informacionTransportista.placaTransportista,
      conductores: [
        {
          tipoDocumentoConductor:
            data.dataGuiaRemision.informacionTransportista
              .documentoTransportista.value,
          nombresConductor:
            data.dataGuiaRemision.informacionTransportista.nombreChofer,
          apellidoConductor:
            data.dataGuiaRemision.informacionTransportista.apellidoChofer,
          numeroLicenciaConductor:
            data.dataGuiaRemision.informacionTransportista.licenciaChofer,
          numeroDocumentoConductor:
            data.dataGuiaRemision.informacionTransportista.rucTransportista,
        },
      ],
      tipoDocumentoTransportista:
        data.dataGuiaRemision.informacionTransportista.documentoTransportista
          .value,
      denominacionTransportista:
        data.dataGuiaRemision.informacionTransportista.nombreChofer +
        " " +
        data.dataGuiaRemision.informacionTransportista.apellidoChofer,
      numeroRucTransportista:
        data.dataGuiaRemision.informacionTransportista.rucTransportista,
    };
  }

  data.productosCotizacion.forEach((producto: any) => {
    datosGuiaRemision.items.push({
      cantidad: producto.cantidad,
      unidadMedida: "NIU",
      descripcion: producto.nombre,
      codigoItem: producto.sku
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 16),
    });
  });

  try {
    if (!responseData.error) {
      const response = await axios(
        `${config.public.apiBase}/facturacion/guia-remision`,
        {
          method: "POST",
          data: datosGuiaRemision,
        }
      );
      responseData.documento = response.data.resultado;
      responseData.message = response.data.message;
      responseData.error = response.data.error;

      // Guarda el transportista para los buscadores; si falla no afecta la guía ya emitida
      if (!responseData.error) {
        const t = data.dataGuiaRemision.informacionTransportista;
        const guardar =
          modalidadTraslado === "01"
            ? axios.post(`${config.public.apiBase}/cliente/transportista`, {
                documento: t.rucTransportista,
                nombre: t.razonSocialTransportista,
              })
            : axios.post(`${config.public.apiBase}/transportista-privado`, t);
        guardar.catch((e) => console.error("No se pudo guardar el transportista:", e));

        const receptor = data.dataGuiaRemision.receptor;
        if (receptor?.documento) {
          axios
            .post(`${config.public.apiBase}/receptor-rotulo`, receptor)
            .catch((e) => console.error("No se pudo guardar el receptor:", e));
        }
      }
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // Error con respuesta del servidor (400, 500, etc)
        switch (error.response.status) {
          case 400:
            responseData.error = true;
            responseData.message =
              error.response.data.message || "Error en la solicitud";
            break;
          case 500:
            responseData.error = true;
            responseData.message =
              error.response.data.message || "Error interno del servidor";
            break;
          default:
            responseData.error = true;
            responseData.message = "Error en la comunicación con el servidor";
        }
      } else if (error.request) {
        // Error sin respuesta del servidor (problemas de red)
        responseData.error = true;
        responseData.message = "No se pudo conectar con el servidor";
      }
    } else {
      // Error que no es de Axios
      responseData.error = true;
      responseData.message = "Error inesperado";
    }
  }

  return responseData;
};
