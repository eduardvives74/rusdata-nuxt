<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Categorias</h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-6">
          <PanelProductosFormCategoria
            :categorias="categorias"
            :edit="editCategory"
            :categoriaEdit="categoriaToEdit"
            @noEdit="noEdit"
            @getCategorias="getCategorias"
          />
        </div>
        <div class="col-6 pl-1">
          <div class="d-flex">
            <div class="col-6">
              <transition name="fade-in-fast" mode="out-in">
                <button
                  v-if="categoriasSeleccionadas.length > 0"
                  class="btn btn-danger mt-1"
                  @click="eliminarCategoriasSeleccionadas"
                >
                  Eliminar Seleccionados
                </button>
              </transition>
            </div>
            <div class="col-6">
              <div class="input">
                <label for=""><strong>Buscar Categoria:</strong> </label>
                <input
                  type="text"
                  @input="buscarCategoria"
                  v-model="queryCategoria"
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
                <td colspan="3" class="text-center">Cargando Categorias</td>
              </tr>
            </tbody>
            <tbody
              v-else-if="
                (!loading && categoriaErrors.sucess === false) ||
                categorias === undefined
              "
            >
              <tr>
                <td
                  v-if="queryCategoria !== ''"
                  colspan="4"
                  class="text-center"
                >
                  No hemos podido encontrar lla categooria que está buscando.
                </td>
                <td v-else colspan="4" class="text-center">
                  No hay atributos cargados
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <PanelCategoryRow
                v-for="categoria in categorias"
                :key="categoria._id"
                :categoria="categoria"
                v-model:selected="categoriasSeleccionadas"
                :optActiva="optActiva"
                :conteos="conteos"
                @toggleOptions="handleOptionsToggle"
                @editCategoria="editCategoria"
                @eliminarCategoria="eliminarCategoria"
              />
            </tbody>
          </table>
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

const categorias: any = ref([]);
const categoriaToEdit: any = ref(null);
const optActiva: any = ref(null);
const editCategory: any = ref(false);
const categoriasSeleccionadas: any = ref([]);
const conteos = ref<Record<string, number>>({});
const isEditing = ref(false);

const categoriaErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);
const isInitialLoad = ref(true);

const emit = defineEmits(["getCategorias", "noEdit"]);

async function getCategorias() {
  const [response, conteosData]: [any, any] = await Promise.all([
    axios(`${config.public.apiBase}/productos/categorias/anidadas?panel=true`, { method: "GET" }),
    $fetch(`${config.public.apiBase}/productos/categorias/conteos`).catch(() => ({})),
  ]);

  const initializeVisible = (cats: any[]): any[] => {
    return cats.map((cat) => ({
      ...cat,
      visible: cat.visible ?? true,
      childrens: cat.childrens ? initializeVisible(cat.childrens) : [],
    }));
  };

  categoriaErrors.value.sucess = true;
  loading.value = false;
  categorias.value = initializeVisible(response.data);
  conteos.value = conteosData || {};
  emit("getCategorias");
}
getCategorias();

function editCategoria(categoria: any) {
  isEditing.value = true;
  categoriaToEdit.value = categoria;
  editCategory.value = true;
}

function noEdit() {
  editCategory.value = false;
  isEditing.value = false;
  emit("noEdit");
}

// Eliminar una Categoria
function eliminarCategoria(id: string, nombre: string) {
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
        `${config.public.apiBase}/productos/categorias/id/${id}`,
        {
          method: "DELETE",
          body: {
            nombre,
          },
        }
      );

      if (response?.success === true) {
        getCategorias();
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

// Eliminar Categorias Seleccionadas
function eliminarCategoriasSeleccionadas() {
  Swal.fire({
    title: `Seguro que quieres borrar las categorias seleccionadas?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(
        `${config.public.apiBase}/productos/categorias/`,
        {
          method: "DELETE",
          body: {
            categorias: categoriasSeleccionadas.value,
          },
        }
      );

      if (response?.success === true) {
        categoriasSeleccionadas.value = [];
        getCategorias();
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

// Buscar Categoria
const queryCategoria = ref("");
function searchInCategory(categoria: any, term: string): boolean {
  const searchTerm = term.toLowerCase();

  // Verifica la categoría actual
  return (
    categoria.nombre?.toLowerCase().includes(searchTerm) ||
    categoria.slug?.toLowerCase().includes(searchTerm) ||
    categoria.descripcion?.toLowerCase().includes(searchTerm)
  );
}

function filterCategories(categories: any[], term: string) {
  if (!term) return categories;
  if (!Array.isArray(categories)) return [];

  return categories.reduce((acc: any[], categoria: any) => {
    const categoryMatches = searchInCategory(categoria, term);
    const hasMatchingChildren = categoria.childrens?.some(
      (child: any) =>
        searchInCategory(child, term) ||
        (child.childrens?.length > 0 &&
          filterCategories(child.childrens, term).length > 0)
    );

    if (categoryMatches) {
      // Si la categoría actual coincide, la incluimos con todos sus hijos
      acc.push({
        ...categoria,
        childrens: categoria.childrens || [],
      });
    } else if (hasMatchingChildren) {
      // Si algún hijo coincide, incluimos la categoría padre con los hijos filtrados
      acc.push({
        ...categoria,
        childrens: filterCategories(categoria.childrens || [], term),
      });
    }

    return acc;
  }, []);
}

const buscarCategoria = async function () {
  loading.value = true;

  try {
    if (!queryCategoria.value.trim()) {
      await getCategorias();
      return;
    }

    // Usar la nueva función de filtrado
    categorias.value = filterCategories(
      categorias.value,
      queryCategoria.value.trim()
    );

    if (categorias.value.length === 0) {
      categoriaErrors.value.sucess = false;
    } else {
      categoriaErrors.value.sucess = true;
    }
  } catch (error) {
    console.error("Error al buscar categorías:", error);
    categoriaErrors.value.sucess = false;
  } finally {
    loading.value = false;
  }
};

function handleOptionsToggle(id: string) {
  if (optActiva.value === id) {
    optActiva.value = null;
  } else {
    optActiva.value = id;
  }
}

watch(
  () => {
    const getAllCategories = (cats: any[]): any[] => {
      let result: any[] = [];
      cats.forEach((cat) => {
        result.push(cat);
        if (cat.childrens && cat.childrens.length > 0) {
          result = result.concat(getAllCategories(cat.childrens));
        }
      });
      return result;
    };
    return getAllCategories(categorias.value).map((c: any) => c.visible);
  },
  async (newValues: any, oldValues: any) => {
    if (isInitialLoad.value || isEditing.value) {
      isInitialLoad.value = false;
      return;
    }

    if (oldValues && oldValues.length > 0) {
      const getAllCategories = (cats: any[]): any[] => {
        let result: any[] = [];
        cats.forEach((cat) => {
          result.push(cat);
          if (cat.childrens && cat.childrens.length > 0) {
            result = result.concat(getAllCategories(cat.childrens));
          }
        });
        return result;
      };

      const allCategories = getAllCategories(categorias.value);

      for (let i = 0; i < allCategories.length; i++) {
        if (newValues[i] !== oldValues[i]) {
          await axios.put(
            `${config.public.apiBase}/productos/categorias/id/${allCategories[i]._id}`,
            allCategories[i]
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

  .child-row {
    background-color: rgba($color: #f5f5f5, $alpha: 0.8);

    .child-indent {
      margin-left: 20px;
      color: #666;
      margin-right: 8px;
    }
  }

  .grandchild-row {
    background-color: rgba($color: #ebebeb, $alpha: 1);

    .grandchild-indent {
      margin-left: 40px;
      color: #888;
      margin-right: 8px;
    }
  }
}
</style>
