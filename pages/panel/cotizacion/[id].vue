<template>
  <div>
    <div class="panel-box mb-2">
      <h1 v-if="fromModal">Generar Documento</h1>
      <h1 v-else>Guardar Documento</h1>
    </div>

    <!-- LOADER -->
    <Loading :visible="cargando" />

    <!-- INFORMACION DEL CLIENTE -->
    <PanelFacturacionInformacionCliente
      v-model="informacionCliente"
      :tipo-documento-opt="tipoDocumentoOpt"
      @consulta-ruc="consultaRuc"
    />

    <!-- PRODUCTOS -->
    <PanelFacturacionProductos
      v-model:productos="productosCotizacion"
      v-model:moneda="monedaCotizacion"
      :editable-nombre="true"
      :tasa-cambio="tasaCambio"
    />

    <!-- DOCUMENTOS Y CONDICIONES -->
    <div class="panel-box mb-2">
      <div class="d-flex">
        <div class="col-12 mb-2">
          <h2>Documentos y Condiciones</h2>
        </div>
        <div class="col-4">
          <div class="input">
            <label for="">Seleccione un Documento</label>
            <vue-select
              :options="documentosOpts"
              label="nombre"
              v-model="documentosCondiciones.documento"
              :clearable="false"
            />
          </div>
        </div>
        <div v-if="documentosCondiciones.documento === 'FACTURA'" class="col-4">
          <div class="input">
            <label for="">Tipo de Factura</label>
            <vue-select
              :options="tiposFacturaOpts"
              v-model="documentosCondiciones.tipoFactura"
              :clearable="false"
            />
          </div>
        </div>
        <div v-if="documentosCondiciones.documento === 'FACTURA'" class="col-4">
          <div class="input">
            <label for="">Retención IGV</label>
            <vue-select
              :options="[0, 3, 6]"
              :get-option-label="(o) => (o === 0 ? 'No aplica' : `${o}%`)"
              v-model="documentosCondiciones.retencionIgv"
              :clearable="false"
            />
          </div>
        </div>
        <div v-if="documentosCondiciones.tipoFactura === 'EXPORTACION' && documentosCondiciones.documento === 'FACTURA'" class="col-4">
          <div class="input">
            <label for="">Cód. UNSPSC <small>(mín. nivel clase, ej: 43211500)</small></label>
            <input
              type="number"
              v-model="documentosCondiciones.codigoProductoSunat"
              placeholder="Ej: 43211500 (dígitos 5-6 ≠ 00)"
            />
          </div>
        </div>
        <div
          v-if="
            documentosCondiciones.documento !==
              'GUIA DE REMISION ELECTRONICA' &&
            documentosCondiciones.documento !== 'ORDEN DE COMPRA'
          "
          class="col-12"
        >
          <div class="d-flex">
            <div class="col-4">
              <div class="input">
                <label for="">Seleccione una Condición</label>
                <vue-select
                  :options="condicionCreditoOpts"
                  label="nombre"
                  v-model="documentosCondiciones.condicion"
                  :clearable="false"
                />
              </div>
            </div>
            <div class="col-4">
              <div class="input">
                <label for="fechaEmision">Fecha de Emisión</label>
                <input
                  type="date"
                  v-model="documentosCondiciones.fechaEmision"
                />
              </div>
            </div>
            <div class="col-4">
              <div class="input">
                <label for="">Forma de Pago</label>
                <vue-select
                  :options="[
                    'Yape',
                    'Plin',
                    'A crédito',
                    'T. Débito',
                    'Efectivo',
                    'T. Cédito',
                    'Déposito Cuenta',
                    'Trans. Fondos',
                  ]"
                  :label="
                    documentosCondiciones.documento === 'ORDEN DE COMPRA'
                      ? 'Requerimiento Tienda'
                      : 'Forma de Pago'
                  "
                  v-model="documentosCondiciones.formaPago"
                />
                <PanelFacturacionFormasPago
                  v-model="documentosCondiciones.formaPago"
                />
              </div>
            </div>
            <div class="col-4">
              <div class="input">
                <label for="">Valides de la Oferta</label>
                <AutoCompleteInput
                  v-model="documentosCondiciones.validesOferta"
                  placeholder=""
                  storageKey="validesOferta"
                  :maxHistory="30"
                />
              </div>
            </div>
            <div class="col-4">
              <div class="input">
                <label for="">Plazo de la Entrega</label>
                <AutoCompleteInput
                  v-model="documentosCondiciones.plazoEntrega"
                  placeholder=""
                  storageKey="plazoEntrega"
                  :maxHistory="30"
                />
              </div>
            </div>
            <div class="col-4">
              <div class="input">
                <label for="">Garantia</label>
                <AutoCompleteInput
                  v-model="documentosCondiciones.garantia"
                  placeholder=""
                  storageKey="garantia"
                  :maxHistory="30"
                />
              </div>
            </div>
            <div class="col-4">
              <div class="input">
                <label for="">Respuesta a garantia</label>
                <AutoCompleteInput
                  v-model="documentosCondiciones.vigenciaCotizacion"
                  placeholder=""
                  storageKey="vigenciaCotizacion"
                  :maxHistory="30"
                />
              </div>
            </div>
            <div v-if="documentosCondiciones.documento === 'PROFORMA'" class="col-4">
              <div class="input">
                <label>
                  <input type="checkbox" v-model="documentosCondiciones.mostrarImagenes" />
                  Mostrar imagen del producto en el PDF
                </label>
              </div>
            </div>
            <div class="col-4">
              <PanelFacturacionCuotas
                v-model="documentosCondiciones.cuotas"
                :montoTotal="montoTotal"
                :simbolo="monedaCotizacion.value === 'S' ? 'S/' : '$'"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ORDEN DE COMPRA -->
    <PanelFacturacionOrdenCompra
      v-if="documentosCondiciones.documento === 'ORDEN DE COMPRA'"
      v-model="datosOrdenCompra"
    />

    <PanelFacturacionGuiaRemision
      v-if="documentosCondiciones.documento === 'GUIA DE REMISION ELECTRONICA'"
      v-model="dataGuiaRemision"
      @usar-mismo-cliente="usarMismoClienteComoTransportista"
    />

    <!-- ACCIONES -->
    <div class="panel-box mb-2">
      <div class="d-flex">
        <div class="col-12">
          <transition name="fade-in" mode="out-in">
            <div v-if="error" class="error-message my-1">
              {{ errorMessage }}
            </div>
          </transition>
          <transition name="fade-in" mode="out-in">
            <div v-if="success" class="success-message my-1">
              {{ successMessage }}
            </div>
          </transition>
        </div>
        <div class="col-12 d-flex gap-1 justify-center">
          <button @click.prevent="guardarCotizacion()">
            <i class="fa fa-floppy-disk" aria-hidden="true"></i>
            <span v-if="fromModal">Generar Documento</span>
            <span v-else>Guardar Documento</span>
          </button>
          <button v-if="!fromModal" @click="downloadPDF()">
            <i class="fas fa-file-pdf"></i> <span>Descargar PDF</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";
import { useToast } from "~/composables/useToast";
import { userAuthStore } from "~/store/auth";

import { generarFactura } from "~/utils/facturacion-electronica/facturas";
import { generarBoleta } from "~/utils/facturacion-electronica/boletas";
import { generarGuiaRemision } from "~/utils/facturacion-electronica/guia-remision";
import {
  tipoDocumentoOpt,
  documentosOpts,
  condicionCreditoOpts,
  tiposFacturaOpts,
} from "~/utils/opciones-facturacion";

const toast = useToast();

const config = useRuntimeConfig();
const route = useRoute();
const authStore = await userAuthStore();
const authUserData: any = computed(() => authStore.getAuthData);

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

// Definir props
const props = defineProps({
  id: {
    type: String,
    default: "",
  },
  fromModal: {
    type: Boolean,
    default: false,
  },
});

const cotizacionID = computed(() => {
  // Preferir el ID pasado como prop (desde el modal)
  if (props.id) {
    console.log("Usando ID desde props:", props.id);
    return props.id;
  }

  // Si no hay ID en props, usar el de la ruta
  if (route.params.id) {
    console.log("Usando ID desde route.params:", route.params.id);
    return route.params.id;
  }

  // Si no hay ninguno, retornar vacío o un valor por defecto
  console.warn("No se encontró ID ni en props ni en route.params");
  return "";
});

const cargando = ref(false);

const monedaCotizacion = ref({
  label: "USD $",
  value: "$",
});

const informacionCliente = ref({
  tipoDocumento: {
    nombre: "DNI",
    tipo: "dni",
  },
  documento: "",
  nombre: "",
  contacto: "",
  direccion: "",
  referencia: "",
  correo: "",
  telefono: "",
  atencion: "",
});

const documentosCondiciones: any = ref({
  documento: "PROFORMA",
  tipoFactura: "GRAVADA",
  retencionIgv: 0,
  condicion: "Transferencia",
  fechaEmision: new Date().toISOString().substring(0, 10),
  formaPago: "",
  validezOferta: "",
  plazoEntrega: "",
  garantia: "",
  vigenciaCotizacion: "",
  mostrarImagenes: true,
  cuotas: [],
});
const today = new Date().toISOString().split("T")[0];
const dataGuiaRemision = ref({
  ubigeoSalida: {
    departamento: 15,
    provincia: 1501,
    distrito: 150105,
    ubigeo: 150105,
  },
  ubigeoLlegada: {
    departamento: null,
    provincia: null,
    distrito: null,
    ubigeo: "",
  },
  direccionSalida:
    "",
  direccionLlegada: "",
  informacionTransportista: {
    modalidadTraslado: "Transporte Publico",
    motivoTraslado: { value: "01", label: "Venta" },
    carga: 0,
    informacionAdicional: "",
    fechaTraslado: today,
    documentoTransportista: {
      value: 6,
      label: "Registro Unico de Contribuyentes",
    },
    rucTransportista: "",
    razonSocialTransportista: "",
    certificadoHabilitacion: "",
    placaTransportista: "",
    nombreChofer: "",
    apellidoChofer: "",
    licenciaChofer: "",
  },
});

const datosOrdenCompra = ref({
  formaPago: "",
  moneda: { label: "SOLES", value: "SOLES" },
  observacion: "",
  facturarNombreDe: "Rusdata",
  rucFacturacion: 20610299143,
  direccionFacturacion: "",
  lugarEntregaMercaderia: "",
  correoEnvioFactura: "",
});

const documento: any = ref(null);

//TASA DE CAMBIO
const tasaCambio = ref(0);
const getTasaCambio = async () => {
  const response: any = await axios(
    `${config.public.apiBase}/configuracion/tasa-cambio`,
    {
      method: "GET",
    }
  );

  if (!response.data.error) {
    tasaCambio.value = response.data.valores.tasa;
  }
};
getTasaCambio();

// SECCION PRODUCTOS
const productosCotizacion: any = ref([]);

const montoTotal = computed(() => {
  return productosCotizacion.value.length > 0
    ? productosCotizacion.value.reduce(
        (total: number, producto: any) =>
          total + producto.precio_unitario * producto.cantidad,
        0
      )
    : 0;
});

const subTotal = computed(() => {
  return montoTotal.value / 1.18;
});

const IGV = computed(() => {
  return montoTotal.value - subTotal.value;
});

watch(monedaCotizacion, (newValue: any, prevValue: any) => {
  if (cargando.value !== true) {
    // $ -> S: convierte el monto actual (respeta precios editados)
    if (newValue.value === "S" && prevValue.value === "$" && tasaCambio.value > 0) {
      productosCotizacion.value.forEach((producto: any) => {
        producto.precio_unitario = (
          Number(producto.precio_unitario) * tasaCambio.value
        ).toFixed(2);
      });
    }
    // S -> $: divide el monto actual entre la tasa (respeta precios editados)
    if (newValue.value === "$" && prevValue.value === "S" && tasaCambio.value > 0) {
      productosCotizacion.value.forEach((producto: any) => {
        producto.precio_unitario = (
          Number(producto.precio_unitario) / tasaCambio.value
        ).toFixed(2);
      });
    }
    // Mantiene el select de moneda de la Orden de Compra en sincronía
    const ocTarget =
      newValue.value === "S"
        ? { label: "SOLES", value: "SOLES" }
        : { label: "DOLAR", value: "DOLAR" };
    if (datosOrdenCompra.value.moneda?.value !== ocTarget.value) {
      datosOrdenCompra.value.moneda = ocTarget;
    }
  }
});

// Cambiar la moneda en la Orden de Compra también cambia la moneda de la cotización
watch(
  () => datosOrdenCompra.value.moneda?.value,
  (ocVal: any) => {
    if (cargando.value === true || !ocVal) return;
    const target = ocVal === "SOLES" ? "S" : "$";
    if (monedaCotizacion.value.value !== target) {
      monedaCotizacion.value =
        target === "S"
          ? { label: "Soles S/", value: "S" }
          : { label: "USD $", value: "$" };
    }
  }
);

// SERIES DE FACTURACION
const seriesFacturacion = ref({
  boletas: "",
  facturas: "",
});
const getSeriesFacturacion = async () => {
  const response: any = await axios(
    `${config.public.apiBase}/configuracion/series-facturacion`,
    {
      method: "GET",
    }
  );

  if (!response.data.error) {
    seriesFacturacion.value = response.data.valores;
  }
};
getSeriesFacturacion();

// ACCIONES
const consultaRuc = async () => {
  const tDocumento = informacionCliente.value.tipoDocumento.tipo;
  const documento = informacionCliente.value.documento;

  let response: any = await axios(
    `${config.public.apiBase}/cliente/${tDocumento}/${documento}`,
    {
      method: "GET",
    }
  );

  if (!response.data.error) {
    informacionCliente.value.nombre = response.data.nombre ?? "";
    informacionCliente.value.contacto = response.data.contacto ?? "";
    informacionCliente.value.direccion = response.data.direccion ?? "";
    informacionCliente.value.referencia = response.data.referencia ?? "";
    informacionCliente.value.correo = response.data.correo ?? "";
    informacionCliente.value.telefono = response.data.telefono ?? "";
  }

  if (
    response.data.error &&
    ["ruc", "dni"].includes(informacionCliente.value.tipoDocumento.tipo)
  ) {
    response = await axios(
      `${config.public.apiBase}/consulta-documento/${tDocumento}?${tDocumento}=${documento}`,
      {
        method: "GET",
      }
    );

    if (!response.data.error) {
      const datos = response.data.resultado;
      informacionCliente.value.nombre =
        tDocumento === "ruc"
          ? datos.razon_social
          : `${datos.nombres} ${datos.apellidoPaterno}  ${datos.apellidoMaterno}`;
      informacionCliente.value.contacto =
        tDocumento === "ruc"
          ? datos.razon_social
          : `${datos.nombres} ${datos.apellidoPaterno}  ${datos.apellidoMaterno}`;
      informacionCliente.value.direccion = datos.direccion ?? "";
    }
  }
};

const guardarCotizacion = async () => {
  cargando.value = true;

  const data: any = {
    monedaCotizacion: monedaCotizacion.value,
    informacionCliente: informacionCliente.value,
    documentosCondiciones: documentosCondiciones.value,
    tasaCambio: tasaCambio.value,
    productosCotizacion: productosCotizacion.value,
    montoTotal: montoTotal.value,
    subTotal: subTotal.value,
    IGV: IGV.value,
    seriesFacturacion: seriesFacturacion.value,
    dataGuiaRemision: dataGuiaRemision.value,
    datosOrdenCompra: datosOrdenCompra.value,
    documento: props.fromModal ? null : documento.value.documento,
  };

  data.informacionCliente.atencion = `${authUserData.value.nombre} ${authUserData.value.apellido}`;

  if (!props.fromModal) {
    data.id = cotizacionID.value;
  }

  let documentoResponse: any = null;
  let documentoSunat = false;

  const cliente = await axios(`${config.public.apiBase}/cliente`, {
    method: "POST",
    data: {
      tipoDocumento: informacionCliente.value.tipoDocumento.nombre,
      documento: informacionCliente.value.documento,
      nombre: informacionCliente.value.nombre,
      contacto: informacionCliente.value.contacto,
      direccion: informacionCliente.value.direccion,
      referencia: informacionCliente.value.referencia,
      correo: informacionCliente.value.correo,
      telefono: informacionCliente.value.telefono,
    },
  });

  if (cliente.data.error) {
    await toast.error(cliente.data.message, {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  }

  switch (documentosCondiciones.value.documento) {
    case "FACTURA":
      documentoResponse = await generarFactura(data);
      if (documentoResponse.error) {
        await toast.error(documentoResponse.message, {
          position: "top-end",
          timer: 3000,
          showCloseButton: true,
        });
        cargando.value = false;
        return false;
      } else {
        data.documento = documentoResponse.documento;
        documentoSunat = true;
      }
      break;

    case "BOLETA ELECTRONICA":
      documentoResponse = await generarBoleta(data);
      if (documentoResponse.error) {
        await toast.error(documentoResponse.message, {
          position: "top-end",
          timer: 3000,
          showCloseButton: true,
        });
        cargando.value = false;
        return false;
      } else {
        data.documento = documentoResponse.documento;
        documentoSunat = true;
      }
      break;

    case "GUIA DE REMISION ELECTRONICA":
      documentoResponse = await generarGuiaRemision(data);
      if (documentoResponse.error) {
        await toast.error(documentoResponse.message, {
          position: "top-end",
          timer: 3000,
          showCloseButton: true,
        });
        cargando.value = false;
        return false;
      } else {
        data.documento = documentoResponse.documento;
        documentoSunat = true;
      }
      break;
    case "NOTA DE CREDITO":
      break;
    default:
      break;
  }

  const response: any = await axios(`${config.public.apiBase}/cotizaciones`, {
    method: "POST",
    data,
  });

  if (response.data.error) {
    await toast.error(response.data.message, {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
    cargando.value = false;
  } else {
    try {
      if (props.fromModal) {
        const pdfFile = await fetch(
          `${config.public.apiBase}/cotizaciones/pdf?id=${response.data.data._id}`
        );
        const blob = await pdfFile.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          `${
            response.data.documento
              ? `${response.data.documento.serie} - ${response.data.documento.numero}`
              : "documento"
          }.pdf`
        );
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        if (data.documentosCondiciones.documento === "GUIA DE REMISION ELECTRONICA") {
          descargarRotuloGuia(response.data.data._id);
        }
      }
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      cargando.value = false;
      await toast.success(response.data.message, {
        position: "top-end",
        timer: 3000,
        showCloseButton: true,
      });
    }
  }
};

const usarMismoClienteComoTransportista = () => {
  dataGuiaRemision.value.informacionTransportista.rucTransportista =
    informacionCliente.value.documento;
  dataGuiaRemision.value.informacionTransportista.razonSocialTransportista =
    informacionCliente.value.nombre;
};

const getCotizacion = async () => {
  cargando.value = true;
  const response: any = await axios(
    `${config.public.apiBase}/cotizaciones/id/${cotizacionID.value}`,
    {
      method: "GET",
    }
  );

  if (response.data.error) {
    await toast.error(response.data.message, {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  } else {
    informacionCliente.value = response.data.informacionCliente;
    monedaCotizacion.value = response.data.monedaCotizacion;
    documentosCondiciones.value = {
      ...response.data.documentosCondiciones,
      tipoFactura: response.data.documentosCondiciones?.tipoFactura ?? 'GRAVADA',
      retencionIgv: response.data.documentosCondiciones?.retencionIgv ?? 0,
      mostrarImagenes: response.data.documentosCondiciones?.mostrarImagenes ?? true,
    };
    productosCotizacion.value = response.data.productosCotizacion;
    documento.value = response.data.documento;

    // Cargar datos de orden de compra si existen
    if (response.data.datosOrdenCompra) {
      datosOrdenCompra.value = response.data.datosOrdenCompra;
    }
  }
};
getCotizacion().then(() => {
  cargando.value = false;
});

const downloadPDF = async () => {
  const urlDoc = `${config.public.apiBase}/cotizaciones/pdf?id=${
    cotizacionID.value
  }&mail=${false}`;
  const pdfFile = await fetch(urlDoc);

  const blob = await pdfFile.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `${
      documento.value
        ? `${documento.value.serie} - ${documento.value.numero}`
        : "documento"
    }.pdf`
  );
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
</script>

<style lang="scss" scoped>
.input {
  padding: 0 1rem;
  margin-bottom: 1rem;
}

.tabla-productos {
  img {
    width: 100px;
    height: 100px;
    object-fit: cover;
  }
}
</style>
