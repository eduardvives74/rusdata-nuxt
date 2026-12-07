<template>
  <div class="panel-box mb-2">
    <div class="d-flex align-items-center">
      <div class="col-12">
        <h2 class="mb-1">Exportar / Importar Productos</h2>
      </div>
      <div class="col-5">
        <div class="input">
          <label for="">Categorias a Exportar</label>
          <PanelCategoriasCheckbox :options="categoriasFiltradas" :seleccionados="categoriasExportar" :conteos="conteos"
            @addCategoria="addCategoria" />
        </div>
        <div class="input">
          <label for="">Atributos</label>
          <vue-select :options="atributosFiltrados" label="nombre" @option:selected="getAtributoItems"
            v-model="atributoSeleccionado" />
        </div>
        <div class="input">
          <label for="">Marcas a Exportar</label>
          <vue-select :options="itemsFiltrados" label="nombre" v-model="itemsAtributoSeleccionados" taggable multiple />
        </div>
        <button @click="exportarProductos" :disabled="isLoading" class="btn">
          <span v-if="isLoading"
            class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          {{ isLoading ? 'Exportando...' : 'Exportar Productos' }}
        </button>
      </div>
      <div class="col-7 px-1">
        <PanelProductosImportarProductos />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
const emit = defineEmits(["addCategoria", "option:created"]);
import { useToast } from '~/composables/useToast'
const toast = useToast()

const config = useRuntimeConfig();

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

// EXPORTAR / IMPORTAR PRODUCTOS
const categorias = ref([]);
const categoriasExportar: any = ref([]);
const conteos = ref<Record<string, number>>({});
// Obtener Categorias
const getCategorias = async function () {
  const response: any = await axios(`${config.public.apiBase}/productos/categorias/anidadas`, { method: "GET" });
  categorias.value = response.data;
};
getCategorias();

function addCategoria(seleccionado: any, categoria: any) {
  const categoriaGuardar = {
    ...categoria,
  };
  delete categoriaGuardar.childrens;
  if (seleccionado.target.checked === true) {
    categoriasExportar.value.push(categoriaGuardar);
  } else {
    const index = categoriasExportar.value.findIndex((c: any) => c._id === categoriaGuardar._id);
    if (index > -1) categoriasExportar.value.splice(index, 1);
  }
  emit("addCategoria", seleccionado, categoria);
}

const atributos = ref([]);
const atributoSeleccionado = ref(null);
const itemsAtributo = ref([]);
const itemsAtributoSeleccionados = ref([]);

const getAtributos = async function () {
  const response: any = await axios(
    `${config.public.apiBase}/productos/atributos`,
    {
      method: "GET",
    }
  );
  atributos.value = response.data.atributos;
};
getAtributos();

// Atributos del Producto
const getAtributoItems = async function (atributoSeleccionado: any) {
  const response: any = await axios(
    `${config.public.apiBase}/productos/atributos/${atributoSeleccionado.slug}/items?&atributoID=${atributoSeleccionado._id}`,
    {
      method: "GET",
    }
  );
  itemsAtributo.value = response.data.itemAtributos;
};

// Facetas cruzadas: valores de atributo -> categorías con productos, categorías -> atributos con productos
const facetas = ref<{ atributos: string[]; items: string[] }>({ atributos: [], items: [] });
const actualizarFacetas = async function () {
  try {
    const response: any = await axios.post('/api/productos/export/facetas', {
      categorias: categoriasExportar.value.map((c: any) => c.slug),
      atributos: itemsAtributoSeleccionados.value.map((a: any) => a.slug).filter(Boolean),
    });
    conteos.value = response.data.conteos || {};
    facetas.value = { atributos: response.data.atributos || [], items: response.data.items || [] };
  } catch (error) {
    console.log(error);
  }
};
watch([categoriasExportar, itemsAtributoSeleccionados], actualizarFacetas, { deep: true, immediate: true });

const filtrarArbol = (nodos: any[]): any[] =>
  (nodos || []).reduce((acc: any[], nodo: any) => {
    const data = nodo._custom?.value || nodo;
    const childrens = filtrarArbol(data.childrens);
    const seleccionada = categoriasExportar.value.some((c: any) => c._id === data._id);
    if (conteos.value[data._id?.toString()] > 0 || childrens.length || seleccionada) {
      acc.push({ ...data, childrens });
    }
    return acc;
  }, []);

const categoriasFiltradas = computed(() =>
  itemsAtributoSeleccionados.value.length ? filtrarArbol(categorias.value) : categorias.value
);
const atributosFiltrados = computed(() =>
  categoriasExportar.value.length
    ? atributos.value.filter((a: any) => facetas.value.atributos.includes(a.slug))
    : atributos.value
);
const itemsFiltrados = computed(() =>
  categoriasExportar.value.length
    ? itemsAtributo.value.filter((i: any) => facetas.value.items.includes(i.slug))
    : itemsAtributo.value
);

const isLoading = ref(false)
const exportarProductos = async function () {
  try {
    isLoading.value = true

    const data: any = {
      categorias: [],
      atributos: [],
    }

    categoriasExportar.value.forEach((categoria: any) => {
      data.categorias.push(categoria.slug)
    });

    itemsAtributoSeleccionados.value.forEach((atributo: any) => {
      data.atributos.push(atributo.slug)
    });

    const response = await axios('/api/productos/export', {
      method: 'POST',
      responseType: 'blob', // Important for handling the file download
      headers: {
        'Accept': 'text/csv'
      },
      data,
    })

    // Get filename from response header or use default
    const contentDisposition = response.headers['content-disposition']
    const filenameMatch = contentDisposition?.match(/filename="(.+)"/)
    const filename = filenameMatch ? filenameMatch[1] : `productos-${new Date().getTime()}.csv`

    // Create blob and download
    const blob = new Blob([response.data], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

  } catch (error) {
    console.log(error);
  } finally {
    isLoading.value = false
  }
};
</script>