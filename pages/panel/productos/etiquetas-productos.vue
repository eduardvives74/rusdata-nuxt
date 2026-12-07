<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Etiquetas</h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-6">
          <PanelProductosFormEtiqueta
            :edit="editCategory"
            :etiqueta-edit="etiquetaToEdit"
            @noEdit="noEdit"
            @getEtiquetas="getEtiquetas"
          />
        </div>
        <div class="col-6 pl-1">
          <div class="d-flex">
            <div class="col-6">
              <transition name="fade-in-fast" mode="out-in">
                <button
                  v-if="etiquetasSeleccionadas.length > 0"
                  class="btn btn-danger mt-1"
                  @click="eliminarEtiquetasSeleccionadas"
                >
                  Eliminar Seleccionados
                </button>
              </transition>
            </div>
            <div class="col-6">
              <div class="input">
                <label for=""><strong>Buscar Etiqueta:</strong> </label>
                <input
                  type="text"
                  @input="buscarEtiqueta"
                  v-model="queryEtiqueta"
                />
              </div>
            </div>
          </div>
          <table class="table-catogoria mt-2">
            <thead>
              <tr>
                <th></th>
                <th></th>
                <th class="titulo">Nombre</th>
                <th></th>
              </tr>
            </thead>
            <tbody v-if="loading">
              <tr>
                <td colspan="3" class="text-center">Cargando Etiquetas</td>
              </tr>
            </tbody>
            <tbody
              v-else-if="
                (!loading && etiquetaErrors.sucess === false) ||
                etiquetas === undefined
              "
            >
              <tr>
                <td v-if="queryEtiqueta !== ''" colspan="3" class="text-center">
                  No hemos podido encontrar las etiquetas que está buscando.
                </td>
                <td v-else colspan="3" class="text-center">
                  No hay etiquetas cargadas
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr v-for="etiqueta in etiquetas" :key="etiqueta._id">
                <td>
                  <input
                    type="checkbox"
                    name="etiquetas-eliminar"
                    :id="etiqueta._id"
                    :value="etiqueta._id"
                    v-model="etiquetasSeleccionadas"
                  />
                </td>
                <td class="imagen">
                  <img
                    v-if="
                      etiqueta.miniatura !== undefined &&
                      etiqueta.miniatura !== null &&
                      etiqueta.miniatura !== ''
                    "
                    :src="etiqueta.miniatura.url"
                    :alt="etiqueta.nombre"
                    class="img-fluid"
                  />
                  <img
                    v-else
                    src="/img/placeholder.webp"
                    :alt="etiqueta.nombre"
                    class="img-fluid b-radius-1"
                  />
                </td>
                <td class="titulo">
                  {{ etiqueta.nombre }}
                </td>
                <td class="opciones">
                  <button
                    class="btn opciones-btn"
                    @click="showOptions(etiqueta._id)"
                    :class="optActiva === etiqueta._id ? 'mostrar' : ''"
                  >
                    <i class="fas fa-tools"></i>
                    <span>Opciones</span>
                    <transition name="fade-in" mode="out-in">
                      <div class="sub-items">
                        <button
                          @click="editCategoria(etiqueta)"
                          class="btn-alt opcion"
                        >
                          <i class="fa fa-pencil" aria-hidden="true"></i>
                          <span>Editar</span>
                        </button>
                        <a
                          :href="`/etiqueta/${etiqueta.slug}`"
                          target="_blank"
                          class="btn-alt opcion"
                          ><i class="fa fa-eye" aria-hidden="true"></i>
                          <span>Ver</span></a
                        >
                        <button
                          class="btn-alt opcion"
                          @click="
                            eliminarEtiquetas(etiqueta._id, etiqueta.nombre)
                          "
                        >
                          <i class="fa fa-trash" aria-hidden="true"></i>
                          <span>Borrar</span>
                        </button>
                      </div>
                    </transition>
                  </button>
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
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();

const etiquetas: any = ref([]);
const etiquetaToEdit: any = ref(null);
const optActiva: any = ref(null);
const editCategory: any = ref(false);
const etiquetasSeleccionadas: any = ref([]);

const etiquetaErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);

//Pagination
const etiquetasPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);

const emit = defineEmits(["changePage", "getEtiquetas", "noEdit"]);

function changePagePagel(page: number) {
  actualPage.value = page;
  if (queryEtiqueta.value !== "") {
    buscarEtiqueta();
  } else {
    getEtiquetas();
  }
  emit("changePage", page);
}

function noEdit() {
  editCategory.value = false;
  emit("noEdit");
}

async function getEtiquetas() {
  const response: any = await axios(
    `${config.public.apiBase}/productos/etiquetas?pagina=${actualPage.value}&porPagina=${etiquetasPerPage.value}`,
    {
      method: "GET",
    }
  );
  etiquetaErrors.value.sucess = true;
  loading.value = false;
  etiquetas.value = response.data.etiquetas;
  totalPages.value = response.data.totalPages;
  emit("getEtiquetas");
}
getEtiquetas();

function editCategoria(etiqueta: any) {
  etiquetaToEdit.value = etiqueta;
  editCategory.value = true;
}

// Eliminar una Categoria
function eliminarEtiquetas(id: string, nombre: string) {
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
        `${config.public.apiBase}/productos/etiquetas/id/${id}`,
        {
          method: "DELETE",
          body: {
            nombre,
          },
        }
      );

      if (response?.success === true) {
        getEtiquetas();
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

// Eliminar Etiquetas Seleccionadas
function eliminarEtiquetasSeleccionadas() {
  Swal.fire({
    title: `Seguro que quieres borrar las etiquetas seleccionadas?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(
        `${config.public.apiBase}/productos/etiquetas/`,
        {
          method: "DELETE",
          body: {
            etiquetas: etiquetasSeleccionadas.value,
          },
        }
      );

      if (response?.success === true) {
        etiquetasSeleccionadas.value = [];
        getEtiquetas();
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

// Buscar Etiqueta
const queryEtiqueta = ref("");
const buscarEtiqueta = async function () {
  loading.value = true;
  const response: any = await axios(
    `${config.public.apiBase}/productos/etiquetas/busqueda?pagina=${actualPage.value}&porPagina=${etiquetasPerPage.value}`,
    {
      method: "POST",
      data: {
        busqueda: queryEtiqueta.value,
      },
    }
  );

  etiquetas.value = response.data.etiquetas;
  totalPages.value = response.data.totalPages;
  loading.value = false;
};
</script>

<style lang="scss" scoped>
.table-catogoria {
  .imagen {
    width: 10%;
  }

  .titulo {
    width: 60%;
    text-align: left;
  }

  .opciones {
    width: 30%;
    text-align: center;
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
</style>
