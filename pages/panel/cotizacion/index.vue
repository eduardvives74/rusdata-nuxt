<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Cotizaciones</h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-12">
          <PanelFacturacionFiltrosCotizaciones
            @aplicarFiltros="aplicarFiltros"
            @limpiarFiltros="limpiarFiltros"
            class="mb-2"
          />

          <div class="tabs-container">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              class="tab-button"
              :class="{ active: tipoDocumentoActivo === tab.value }"
              @click="cambiarTipoDocumento(tab.value)"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="d-flex">
            <div class="col-4">
              <transition name="fade-in-fast" mode="out-in">
                <button
                  v-if="cotizacionesSeleccionasdas.length > 0"
                  class="btn btn-danger mt-1"
                  @click="eliminarCotizacionesSeleccionadas"
                >
                  Eliminar Seleccionados
                </button>
              </transition>
            </div>
          </div>

          <table class="table-cotizaciones mt-2">
            <thead>
              <tr>
                <th>
                  <input type="checkbox" @click="selectAllBox($event)" />
                </th>
                <th class="fecha-publicacion">Fecha Creado</th>
                <th class="serie">Serie</th>
                <th class="numero">Numero</th>
                <th class="documento">Documento</th>
                <th class="titulo">Nombre</th>
                <th class="precio">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody v-if="loading">
              <tr>
                <td colspan="8" class="text-center">Cargando Cotizaciones</td>
              </tr>
            </tbody>
            <tbody
              v-else-if="
                (!loading && cotizacionErrors.sucess === false) ||
                (!loading && cotizaciones === undefined)
              "
            >
              <tr>
                <td colspan="8" class="text-center">
                  No hay cotizaciones cargadas.
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr v-for="cotizacion in cotizaciones" :key="cotizacion._id">
                <td>
                  <input
                    type="checkbox"
                    name="cotizaciones-eliminar"
                    :id="cotizacion._id"
                    :value="cotizacion._id"
                    v-model="cotizacionesSeleccionasdas"
                  />
                </td>
                <td class="fecha-publicacion">
                  {{ $toDDMMYYYY(cotizacion.createdAt) }}
                </td>
                <td>
                  {{
                    cotizacion.documento !== undefined &&
                    cotizacion.documento !== null
                      ? cotizacion.documento.serie
                      : "-"
                  }}
                </td>
                <td>
                  {{
                    cotizacion.documento !== undefined &&
                    cotizacion.documento !== null
                      ? cotizacion.documento.numero
                      : "-"
                  }}
                  <small v-if="cotizacion.documento?.anulado" class="tag-anulado">ANULADO</small>
                </td>
                <td class="documento">
                  {{ cotizacion.informacionCliente.tipoDocumento.nombre }}
                  {{ cotizacion.informacionCliente.documento }}
                </td>
                <td class="titulo">
                  {{ cotizacion.informacionCliente.nombre }}
                </td>
                <td class="precio">
                  {{
                    cotizacion.monedaCotizacion.value === "S"
                      ? `S/ ${cotizacion.montoTotal.toFixed(2)}`
                      : `USD ${cotizacion.montoTotal.toFixed(2)}`
                  }}
                </td>
                <td class="opciones">
                  <div class="opciones-container">
                    <button
                      @click="
                        descargarDocumento(
                          cotizacion.documentosCondiciones.documento,
                          cotizacion.documento,
                          cotizacion._id
                        )
                      "
                    >
                      <i class="fas fa-file-pdf" aria-hidden="true"></i>
                    </button>
                    <button
                      v-if="cotizacion.documentosCondiciones.documento === 'GUIA DE REMISION ELECTRONICA' && cotizacion.documento"
                      title="Descargar rótulo"
                      @click="descargarRotuloGuia(cotizacion._id)"
                    >
                      <i class="fas fa-box" aria-hidden="true"></i>
                    </button>
                    <button
                      class="btn opciones-btn"
                      @click="showOptions(cotizacion._id)"
                      :class="optActiva === cotizacion._id ? 'mostrar' : ''"
                    >
                      <i class="fas fa-tools"></i>
                      <span>Opciones</span>
                      <transition name="fade-in" mode="out-in">
                        <div class="sub-items">
                          <!-- Prueba con Pinia -->
                          <button @click="openModalCotizacion(cotizacion._id)">
                            Generar Documento
                          </button>
                          <NuxtLink
                            :to="`/panel/cotizacion/${cotizacion._id}`"
                            class="btn-alt opcion"
                            ><i class="fa fa-pencil" aria-hidden="true"></i>
                            <span>Editar</span>
                          </NuxtLink>
                          <button
                            v-if="esAnulable(cotizacion)"
                            class="btn-alt opcion"
                            @click="anularDocumento(cotizacion)"
                          >
                            <i class="fa fa-ban" aria-hidden="true"></i>
                            <span>Anular</span>
                          </button>
                          <button
                            v-if="esAnulable(cotizacion) && cotizacion.documentosCondiciones.documento === 'FACTURA'"
                            class="btn-alt opcion"
                            @click="anularDocumento(cotizacion, 'nota-credito')"
                          >
                            <i class="fa fa-file-text" aria-hidden="true"></i>
                            <span>Anular con Nota de Crédito</span>
                          </button>
                          <button
                            v-if="cotizacion.documento?.anulacion?.notaCredito && !cotizacion.documento?.anulacion?.notaCreditoId"
                            class="btn-alt opcion"
                            @click="registrarNotaCredito(cotizacion)"
                          >
                            <i class="fa fa-file-text" aria-hidden="true"></i>
                            <span>Registrar Nota de Crédito</span>
                          </button>
                          <button
                            class="btn-alt opcion"
                            @click="
                              eliminarCotizaciones(
                                cotizacion._id,
                                cotizacion.informacionCliente.nombre
                              )
                            "
                          >
                            <i class="fa fa-trash" aria-hidden="true"></i>
                            <span>Borrar</span>
                          </button>
                        </div>
                      </transition>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="mt-2 mb-1">
            <Paginacion
              :actualPage="actualPage"
              :totalPages="totalPages"
              emit="changePage"
              @changePage="changePagePagel"
            />
          </div>
        </div>
      </div>
      <ModalCotizacion />
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";
import { useModalStore } from "~/store/modalStore";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();
// Para el modal con Pinia
const modalStore = useModalStore();

function openModalCotizacion(cotizacionId: string) {
  console.log("Abriendo modal para producto:", cotizacionId);
  modalStore.openCotizacionModal(cotizacionId);
}

const cotizaciones: any = ref([]);
const optActiva: any = ref(null);
const cotizacionesSeleccionasdas: any = ref([]);
const queryCotizacion = ref("");
const tipoDocumentoActivo = ref("TODOS");
const filtrosActivos = ref<any>({});

const tabs = [
  { label: "Todos", value: "TODOS" },
  { label: "Cotización", value: "PROFORMA" },
  { label: "Factura", value: "FACTURA" },
  { label: "Boleta", value: "BOLETA ELECTRONICA" },
  { label: "Nota de Crédito", value: "NOTA DE CREDITO" },
  { label: "Guías de remisión", value: "GUIA DE REMISION ELECTRONICA" },
  { label: "Orden de Compra", value: "ORDEN DE COMPRA" },
];

const cotizacionErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);

//Pagination
const cotizacionesPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);


const emit = defineEmits(["changePage", "getCotizaciones"]);

function changePagePagel(page: number) {
  actualPage.value = page;
  getCotizaciones();
  emit("changePage", page);
}

function cambiarTipoDocumento(tipo: string) {
  tipoDocumentoActivo.value = tipo;
  actualPage.value = 1;
  getCotizaciones();
}

// Obtener Cotizaciones
async function getCotizaciones() {
  let response: any = "";
  const tipoDocParam = tipoDocumentoActivo.value !== "TODOS" ? `&tipoDocumento=${encodeURIComponent(tipoDocumentoActivo.value)}` : "";
  const hayFiltros = Object.keys(filtrosActivos.value).some((key) => {
    const value = filtrosActivos.value[key];
    return value !== "" && value !== null && value !== undefined;
  });

  if (queryCotizacion.value !== "" || hayFiltros) {
    response = await axios(
      `${config.public.apiBase}/cotizaciones/busqueda?pagina=${actualPage.value}&porPagina=${cotizacionesPerPage.value}${tipoDocParam}`,
      {
        method: "POST",
        data: {
          busqueda: queryCotizacion.value,
          filtros: hayFiltros ? filtrosActivos.value : null
        },
      }
    );
  } else {
    response = await axios(
      `${config.public.apiBase}/cotizaciones?pagina=${actualPage.value}&porPagina=${cotizacionesPerPage.value}${tipoDocParam}`,
      {
        method: "GET",
      }
    );
  }
  cotizacionErrors.value.sucess = true;
  loading.value = false;
  cotizaciones.value = response.data.cotizaciones;
  totalPages.value = response.data.totalPages;
  emit("getCotizaciones");
}
getCotizaciones();

//Seleccionar Todos
const selectAllBox = function (event: any) {
  if (
    cotizacionesSeleccionasdas.value.length < cotizaciones.value.length &&
    event.target.checked
  ) {
    cotizaciones.value.forEach((cotizacion: any) => {
      cotizacionesSeleccionasdas.value.push(cotizacion._id);
    });
  } else {
    cotizacionesSeleccionasdas.value = [];
  }
};

// Eliminar un Cotizacion
function eliminarCotizaciones(id: string, nombre: string) {
  Swal.fire({
    title: `Seguro que quieres borrar ${nombre}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(
        `${config.public.apiBase}/cotizaciones/id/${id}`,
        {
          method: "DELETE",
          body: {
            nombre,
          },
        }
      );

      if (response?.success === true) {
        getCotizaciones();
        Swal.fire(response.message, "", "success");
      } else {
        Swal.fire(
          "Error, algo ha salido mal, intente nuevamente!",
          "",
          "success"
        );
      }
    }
  });
}

// Eliminar Cotizaciones Seleccionadas
function eliminarCotizacionesSeleccionadas() {
  Swal.fire({
    title: `Seguro que quieres borrar las cotizaciones seleccionadas?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(
        `${config.public.apiBase}/cotizaciones/`,
        {
          method: "DELETE",
          body: {
            cotizaciones: cotizacionesSeleccionasdas.value,
          },
        }
      );

      if (response?.success === true) {
        cotizacionesSeleccionasdas.value = [];
        getCotizaciones();
        Swal.fire(response.message, "", "success");
      } else {
        Swal.fire(
          "Error, algo ha salido mal, intente nuevamente!",
          "",
          "success"
        );
      }
    }
  });
}

const showOptions = function (id: any) {
  if (optActiva.value === null || optActiva.value !== id) {
    optActiva.value = id;
  } else {
    optActiva.value = null;
  }
};

const descargarDocumento = async (
  tipo: string,
  documento: any,
  idCotizacion: string
) => {
  const urlDoc = `${
    config.public.apiBase
  }/cotizaciones/pdf?id=${idCotizacion}&mail=${false}`;
  const pdfFile = await fetch(urlDoc);

  const blob = await pdfFile.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `${
      documento ? `${documento.serie} - ${documento.numero}` : "documento"
    }.pdf`
  );
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const esAnulable = (cotizacion: any) =>
  ["FACTURA", "BOLETA ELECTRONICA"].includes(cotizacion.documentosCondiciones?.documento) &&
  cotizacion.documento?.serie &&
  !cotizacion.documento?.anulado;

// Anular factura/boleta: comunicación de baja SUNAT, o nota de crédito (solo facturas)
async function anularDocumento(cotizacion: any, modo: "baja" | "nota-credito" = "baja") {
  const { serie, numero } = cotizacion.documento;
  const { value: motivo } = await Swal.fire({
    title: modo === "nota-credito" ? `Emitir Nota de Crédito para ${serie}-${numero}?` : `Anular ${serie}-${numero}?`,
    text: modo === "nota-credito"
      ? "Se emitirá una Nota de Crédito (anulación de la operación) que referencia esta factura. Esta acción no se puede deshacer."
      : "Se enviará la comunicación de baja a SUNAT. Esta acción no se puede deshacer.",
    icon: "warning",
    input: "text",
    inputLabel: "Motivo de anulación",
    inputValidator: (v) => (!v?.trim() ? "Ingrese un motivo" : null),
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: "Anular",
    cancelButtonText: "Cancelar",
  });
  if (!motivo) return;

  const response: any = await $fetch(`${config.public.apiBase}/facturacion/anular`, {
    method: "POST",
    body: { id: cotizacion._id, motivo, modo },
  }).catch((e) => e.data);

  manejarRespuestaAnulacion(response);
}

// NC emitida antes de que se guardara en el listado: la registra (sin reemitir)
async function registrarNotaCredito(cotizacion: any) {
  const response: any = await $fetch(`${config.public.apiBase}/facturacion/anular`, {
    method: "POST",
    body: { id: cotizacion._id, motivo: cotizacion.documento.anulacion.motivo, modo: "nota-credito" },
  }).catch((e) => e.data);
  manejarRespuestaAnulacion(response);
}

async function manejarRespuestaAnulacion(response: any) {
  if (response?.error === false) {
    getCotizaciones();
    Swal.fire(response.message, "", "success");
    if (response.notaCreditoId) {
      const nc: any = await $fetch(`${config.public.apiBase}/cotizaciones/id/${response.notaCreditoId}`).catch(() => null);
      descargarDocumento("NOTA DE CREDITO", nc?.documento, response.notaCreditoId);
    }
  } else {
    Swal.fire("Error", response?.message ?? "Algo ha salido mal, intente nuevamente.", "error");
  }
}

function aplicarFiltros(filtros: any) {
  filtrosActivos.value = filtros;
  actualPage.value = 1;
  getCotizaciones();
}

function limpiarFiltros() {
  filtrosActivos.value = {};
  actualPage.value = 1;
  getCotizaciones();
}
</script>

<style lang="scss" scoped>
.table-cotizaciones {
  .documento {
    width: 10%;
  }

  .fecha-publicacion {
    width: 10%;
  }

  .titulo {
    width: 30%;
    text-align: left;
  }

  .correo {
    width: 10%;
  }

  .inventario {
    width: 10%;
  }

  .precio {
    width: 10%;
  }

  .categorias-cotizacion {
    width: 10%;

    .categorias-cotizacion-contenedor {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
  }

  .opciones {
    width: 20%;
    text-align: center;
    border: 0;

    .opciones-container {
      display: flex;
      gap: 0.25rem;
    }
  }
}

.opciones-btn {
  position: relative;
  margin: 0 auto;

  .sub-items {
    position: absolute;
    display: none;
    top: 100%;
    left: 0;
  }

  &.mostrar {
    .sub-items {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0.5rem;
      background: white;
      box-shadow: 0 0 20px rgba($color: $primary, $alpha: 0.25);
      z-index: 10;
    }
  }
}

.tag-anulado {
  display: block;
  color: #d33;
  font-weight: 700;
}

.tabs-container {
  display: flex;
  gap: 0.5rem;
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 0.5rem;
}

.tab-button {
  padding: 0.5rem 1rem;
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  cursor: pointer;
  font-weight: 500;
  color: #666;
  transition: all 0.3s ease;

  &:hover, &:focus, &.active {
    color: $primary;
    background-color: $white;
    border-bottom-color: $primary;
    box-shadow: none;
  }
}
</style>
