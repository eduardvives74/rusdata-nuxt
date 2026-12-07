<template>
  <div>
    <div class="panel-box mb-2">
      <h1>
        Valores de Atributo {{ atributo !== null ? atributo.nombre : "" }}
      </h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-6">
          <PanelProductosFormItemAtributo
            :page-slug="pageSlug"
            :id-atributo="atributo !== null ? atributo._id : ''"
            :edit="editItemAtributo"
            :item-atributo-edit="itemAtributoToEdit"
            @noEdit="noEdit"
            @getItemAtributos="getAtributos"
          />
        </div>
        <div class="col-6 pl-1">
          <div class="d-flex">
            <div class="col-6"></div>
            <div class="col-6">
              <div class="input">
                <label for=""><strong>Buscar Atributo:</strong> </label>
                <input
                  type="text"
                  @input="buscarAtributo"
                  v-model="queryAtributo"
                />
              </div>
            </div>
          </div>
          <table class="table-catogoria mt-2">
            <thead>
              <tr>
                <th></th>
                <th class="titulo">Nombre</th>
                <th></th>
              </tr>
            </thead>
            <tbody v-if="loading">
              <tr>
                <td colspan="3" class="text-center">Cargando Atributos</td>
              </tr>
            </tbody>
            <tbody
              v-else-if="
                (!loading && itemAtributoErrors.sucess === false) ||
                itemAtributos === undefined
              "
            >
              <tr>
                <td v-if="queryAtributo !== ''" colspan="3" class="text-center">
                  No hemos podido encontrar el atributo que está buscando.
                </td>
                <td v-else colspan="3" class="text-center">
                  No hay atributos cargados
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr v-for="itemAtributo in itemAtributos" :key="itemAtributo._id">
                <td class="imagen">
                  <img
                    v-if="
                      itemAtributo.miniatura !== undefined &&
                      itemAtributo.miniatura !== null &&
                      itemAtributo.miniatura !== ''
                    "
                    :src="itemAtributo.miniatura.url"
                    :alt="itemAtributo.nombre"
                    class="img-fluid"
                  />
                  <img
                    v-else
                    src="/img/placeholder.webp"
                    :alt="itemAtributo.nombre"
                    class="img-fluid b-radius-1"
                  />
                </td>
                <td class="titulo">
                  {{ itemAtributo.nombre }}
                </td>
                <td class="opciones">
                  <button
                    class="btn opciones-btn"
                    @click="showOptions(itemAtributo._id)"
                    :class="optActiva === itemAtributo._id ? 'mostrar' : ''"
                  >
                    <i class="fas fa-tools"></i>
                    <span>Opciones</span>
                    <transition name="fade-in" mode="out-in">
                      <div class="sub-items">
                        <button
                          @click="editAtributoItem(itemAtributo)"
                          class="btn-alt opcion"
                        >
                          <i class="fa fa-pencil" aria-hidden="true"></i>
                          <span>Editar</span>
                        </button>
                        <a
                          :href="`/itemAtributo/${itemAtributo.slug}`"
                          target="_blank"
                          class="btn-alt opcion"
                          ><i class="fa fa-eye" aria-hidden="true"></i>
                          <span>Ver</span></a
                        >
                        <button
                          class="btn-alt opcion"
                          @click="
                            deleteFile(itemAtributo._id, itemAtributo.nombre)
                          "
                        >
                          <i class="fa fa-trash" aria-hidden="true"></i>
                          <span>Borrar</span>
                        </button>
                      </div>
                    </transition>
                  </button>
                  <Toggle
                    :label="`Visible`"
                    v-model:checked="itemAtributo.visible"
                  />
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
const route = useRoute();
const pageSlug = ref(route.params.slug);

const atributo: any = ref(null);
const itemAtributos: any = ref([]);
const itemAtributoToEdit: any = ref(null);
const optActiva: any = ref(null);
const editItemAtributo: any = ref(false);
const isEditing = ref(false);

const itemAtributoErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);

//Pagination
const itemAtributosPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);

const emit = defineEmits(["changePage", "getItemAtributos", "noEdit"]);

function changePagePagel(page: number) {
  actualPage.value = page;
  if (queryAtributo.value !== "") {
    buscarAtributo();
  } else {
    getAtributos();
  }
  emit("changePage", page);
}

function noEdit() {
  editItemAtributo.value = false;
  isEditing.value = false;
  emit("noEdit");
}

async function getParentAtrubute() {
  const atributoQuery: any = await axios(
    `${config.public.apiBase}/productos/atributos/${pageSlug.value}`,
    {
      method: "GET",
    }
  );
  atributo.value = atributoQuery.data;
}
await getParentAtrubute();

async function getAtributos() {
  const response: any = await axios(
    `${config.public.apiBase}/productos/atributos/${pageSlug.value}/items?pagina=${actualPage.value}&porPagina=${itemAtributosPerPage.value}&atributoID=${atributo.value._id}&panel=true`,
    {
      method: "GET",
    }
  );
  itemAtributoErrors.value.sucess = true;
  loading.value = false;
  itemAtributos.value = response.data.itemAtributos.map((item: any) => ({
    ...item,
    visible: item.visible ?? true,
  }));
  totalPages.value = response.data.totalPages;
  emit("getItemAtributos");
}
getAtributos();

function editAtributoItem(itemAtributo: any) {
  isEditing.value = true;
  itemAtributoToEdit.value = itemAtributo;
  editItemAtributo.value = true;
}

function deleteFile(id: string, nombre: string) {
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
        `${config.public.apiBase}/productos/atributos/${pageSlug.value}/items/id/${id}`,
        {
          method: "DELETE",
          body: {
            nombre,
          },
        }
      );

      if (response?.success === true) {
        getAtributos();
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

// Buscar Atributos
const queryAtributo = ref("");
const buscarAtributo = async function () {
  loading.value = true;
  const response: any = await axios(
    `${config.public.apiBase}/productos/atributos/${pageSlug.value}/items/busqueda?pagina=${actualPage.value}&porPagina=${itemAtributosPerPage.value}&atributoID=${atributo.value._id}`,
    {
      method: "POST",
      data: {
        busqueda: queryAtributo.value,
      },
    }
  );

  itemAtributos.value = response.data.itemAtributos;
  totalPages.value = response.data.totalPages;
  loading.value = false;
};

const isInitialLoad = ref(true);

watch(
  () => itemAtributos.value.map((i: any) => i.visible),
  async (newValues: any, oldValues: any) => {
    if (isInitialLoad.value || isEditing.value) {
      isInitialLoad.value = false;
      return;
    }

    if (oldValues && oldValues.length > 0) {
      for (let i = 0; i < itemAtributos.value.length; i++) {
        if (newValues[i] !== oldValues[i]) {
          await axios.put(
            `${config.public.apiBase}/productos/atributos/${pageSlug.value}/items/id/${itemAtributos.value[i]._id}`,
            itemAtributos.value[i]
          );
        }
      }
    }
  },
  { deep: true }
);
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
