<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Atributos</h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-6">
          <PanelProductosFormAtributo
            :edit="editCategory"
            :atributoEdit="atributoToEdit"
            @noEdit="noEdit"
            @getAtributos="getAtributos"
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
                (!loading && atributoErrors.sucess === false) ||
                atributos === undefined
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
              <tr v-for="atributo in atributos" :key="atributo._id">
                <td class="titulo">
                  <NuxtLink
                    :href="`/panel/productos/atributos-productos/${atributo.slug}`"
                    class="btn-alt opcion"
                  >
                    {{ atributo.nombre }}
                  </NuxtLink>
                </td>
                <td class="opciones">
                  <button
                    class="btn opciones-btn"
                    @click="showOptions(atributo._id)"
                    :class="optActiva === atributo._id ? 'mostrar' : ''"
                  >
                    <i class="fas fa-tools"></i>
                    <span>Opciones</span>
                    <transition name="fade-in" mode="out-in">
                      <div class="sub-items">
                        <NuxtLink
                          :href="`/panel/productos/atributos-productos/${atributo.slug}`"
                          class="btn-alt opcion"
                        >
                          <i class="fa-solid fa-grid-2"></i>
                          <span>Valores</span>
                        </NuxtLink>
                        <button
                          @click="editCategoria(atributo)"
                          class="btn-alt opcion"
                        >
                          <i class="fa fa-pencil" aria-hidden="true"></i>
                          <span>Editar</span>
                        </button>
                        <a
                          :href="`/atributo/${atributo.slug}`"
                          target="_blank"
                          class="btn-alt opcion"
                        >
                          <i class="fa fa-eye" aria-hidden="true"></i>
                          <span>Ver</span></a
                        >
                        <button
                          class="btn-alt opcion"
                          @click="deleteFile(atributo._id, atributo.nombre)"
                        >
                          <i class="fa fa-trash" aria-hidden="true"></i>
                          <span>Borrar</span>
                        </button>
                      </div>
                    </transition>
                  </button>
                  <Toggle
                    :label="`Visible`"
                    v-model:checked="atributo.visible"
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

const atributos: any = ref([]);
const atributoToEdit: any = ref(null);
const optActiva: any = ref(null);
const editCategory: any = ref(false);
const isEditing = ref(false);

const atributoErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);

//Pagination
const atributosPerPage = ref(10);
const actualPage = ref(1);
const totalPages = ref(1);

const emit = defineEmits(["changePage", "getAtributos", "noEdit"]);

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
  editCategory.value = false;
  isEditing.value = false;
  emit("noEdit");
}

async function getAtributos() {
  const response: any = await axios(
    `${config.public.apiBase}/productos/atributos?pagina=${actualPage.value}&porPagina=${atributosPerPage.value}&panel=true`,
    {
      method: "GET",
    }
  );
  atributoErrors.value.sucess = true;
  loading.value = false;
  atributos.value = response.data.atributos.map((atributo: any) => ({
    ...atributo,
    visible: atributo.visible ?? true,
  }));
  totalPages.value = response.data.totalPages;
  emit("getAtributos");
}
getAtributos();

function editCategoria(atributo: any) {
  isEditing.value = true;
  atributoToEdit.value = atributo;
  editCategory.value = true;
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
        `${config.public.apiBase}/productos/atributos/id/${id}`,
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
    `${config.public.apiBase}/productos/atributos/busqueda?pagina=${actualPage.value}&porPagina=${atributosPerPage.value}`,
    {
      method: "POST",
      data: {
        busqueda: queryAtributo.value,
      },
    }
  );

  atributos.value = response.data.atributos;
  totalPages.value = response.data.totalPages;
  loading.value = false;
};

const isInitialLoad = ref(true);

watch(
  () => atributos.value.map((a: any) => a.visible),
  async (newValues: any, oldValues: any) => {
    if (isInitialLoad.value || isEditing.value) {
      isInitialLoad.value = false;
      return;
    }

    if (oldValues && oldValues.length > 0) {
      for (let i = 0; i < atributos.value.length; i++) {
        if (newValues[i] !== oldValues[i]) {
          await axios.put(
            `${config.public.apiBase}/productos/atributos/id/${atributos.value[i]._id}`,
            atributos.value[i]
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
  .titulo {
    width: 70%;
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
