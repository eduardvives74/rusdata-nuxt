<template>
  <form @submit.prevent="guardarCotizacion()">
    <div class="panel-box mb-2">
      <h1>Crear Cotización</h1>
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
        <div class="col-12 d-flex gap-1 justify-center">
          <button type="submit">
            <i class="fa fa-floppy-disk" aria-hidden="true"></i>
            <span>Generar Documento</span>
          </button>
        </div>
      </div>
    </div>
  </form>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";
import { userAuthStore } from "~/store/auth";

import {
  tipoDocumentoOpt,
  documentosOpts,
  condicionCreditoOpts,
  tiposFacturaOpts,
} from "~/utils/opciones-facturacion";
import { useToast } from "~/composables/useToast";
const toast = useToast();

const config = useRuntimeConfig();
const authStore = await userAuthStore();
const authUserData: any = computed(() => authStore.getAuthData);

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

import { generarFactura } from "~/utils/facturacion-electronica/facturas";
import { generarBoleta } from "~/utils/facturacion-electronica/boletas";
import { generarGuiaRemision } from "~/utils/facturacion-electronica/guia-remision";

const cargando = ref(false);

const monedaCotizacion = ref({
  label: "USD $",
  value: "$",
});

const informacionCliente = ref({
  tipoDocumento: {
    nombre: "RUC",
    tipo: "ruc",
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
  direccionSalida: "",
  direccionLlegada: "",
  informacionTransportista: {
    modalidadTraslado: "Transporte Publico",
    motivoTraslado: { value: "01", label: "Venta" },
    carga: 1,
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
});

// Cambiar la moneda en la Orden de Compra también cambia la moneda de la cotización
watch(
  () => datosOrdenCompra.value.moneda?.value,
  (ocVal: any) => {
    if (!ocVal) return;
    const target = ocVal === "SOLES" ? "S" : "$";
    if (monedaCotizacion.value.value !== target) {
      monedaCotizacion.value =
        target === "S"
          ? { label: "Soles S/", value: "S" }
          : { label: "USD $", value: "$" };
    }
  }
);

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
        tDocumento === "ruc" ? datos.razon_social : datos.full_name;
      informacionCliente.value.contacto =
        tDocumento === "ruc" ? datos.razon_social : datos.full_name;
      informacionCliente.value.direccion = datos.direccion ?? "";
    }
  }
};

const resetForm = () => {
  monedaCotizacion.value = {
    label: "USD $",
    value: "$",
  };

  informacionCliente.value = {
    tipoDocumento: {
      nombre: "RUC",
      tipo: "ruc",
    },
    documento: "",
    nombre: "",
    contacto: "",
    direccion: "",
    referencia: "",
    correo: "",
    telefono: "",
    atencion: "",
  };

  documentosCondiciones.value = {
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
  };

  dataGuiaRemision.value = {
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
    direccionSalida: "",
    direccionLlegada: "",
    informacionTransportista: {
      modalidadTraslado: "Transporte Publico",
      motivoTraslado: { value: "01", label: "Venta" },
      carga: 1,
      informacionAdicional: "",
      fechaTraslado: new Date().toISOString().split("T")[0],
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
  };

  datosOrdenCompra.value = {
    formaPago: "",
    moneda: { label: "SOLES", value: "SOLES" },
    observacion: "",
    facturarNombreDe: "Rusdata",
    rucFacturacion: 20610299143,
    direccionFacturacion: "",
    lugarEntregaMercaderia: "",
    correoEnvioFactura: "",
  };

  productosCotizacion.value = [];
};

const validarInventario = async () => {
  const productosInsuficientes: any[] = [];

  for (const productoCotizacion of productosCotizacion.value) {
    const response: any = await axios(
      `${config.public.apiBase}/productos/id/${productoCotizacion._id}`,
      {
        method: "GET",
      }
    );

    if (!response.data.error) {
      const producto = response.data;

      if (producto.gestionar_inventario) {
        const cantidadDisponible = producto.inventario.cantidad_producto;
        const cantidadSolicitada = productoCotizacion.cantidad;

        if (cantidadSolicitada > cantidadDisponible) {
          productosInsuficientes.push({
            nombre: producto.nombre,
            disponible: cantidadDisponible,
            solicitada: cantidadSolicitada,
            _id: producto._id,
          });
        }
      }
    }
  }

  if (productosInsuficientes.length > 0) {
    const listaProductos = productosInsuficientes
      .map(
        (p) =>
          `<li><strong>${p.nombre}</strong>: Disponible: ${p.disponible}, Solicitado: ${p.solicitada}</li>`
      )
      .join("");

    cargando.value = false;

    const result = await Swal.fire({
      title: "Inventario Insuficiente",
      html: `<p>Los siguientes productos no tienen suficiente inventario:</p><ul style="text-align: left;">${listaProductos}</ul><p>¿Desea generar el documento de todas formas?</p>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, generar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
    });

    cargando.value = true;

    return result.isConfirmed;
  }

  return true;
};

const reducirInventario = async () => {
  for (const productoCotizacion of productosCotizacion.value) {
    const response: any = await axios(
      `${config.public.apiBase}/productos/id/${productoCotizacion._id}`,
      {
        method: "GET",
      }
    );

    if (!response.data.error) {
      const producto = response.data;

      if (producto.gestionar_inventario) {
        const nuevaCantidad = producto.inventario.cantidad_producto - productoCotizacion.cantidad;

        await axios(
          `${config.public.apiBase}/productos/id/${productoCotizacion._id}`,
          {
            method: "PUT",
            data: {
              ...producto,
              inventario: {
                ...producto.inventario,
                cantidad_producto: nuevaCantidad,
              },
            },
          }
        );
      }
    }
  }
};

const guardarCotizacion = async () => {
  cargando.value = true;

  const debeReducirInventario =
    documentosCondiciones.value.documento === "FACTURA" ||
    documentosCondiciones.value.documento === "BOLETA ELECTRONICA" ||
    documentosCondiciones.value.documento === "NOTA DE VENTA";

  if (debeReducirInventario) {
    const puedeGenerar = await validarInventario();
    if (!puedeGenerar) {
      cargando.value = false;
      return;
    }
  }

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
    documento: null,
  };

  data.informacionCliente.atencion = `${authUserData.value.nombre} ${authUserData.value.apellido}`;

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
    case "ORDEN DE COMPRA":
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
    if (debeReducirInventario) {
      await reducirInventario();
    }

    try {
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
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      cargando.value = false;
      await toast.success(response.data.message, {
        position: "top-end",
        timer: 3000,
        showCloseButton: true,
      });
      resetForm();
    }
  }
};

const usarMismoClienteComoTransportista = () => {
  dataGuiaRemision.value.informacionTransportista.rucTransportista =
    informacionCliente.value.documento;
  dataGuiaRemision.value.informacionTransportista.razonSocialTransportista =
    informacionCliente.value.nombre;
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
