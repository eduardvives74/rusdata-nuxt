<template>
  <vue-select
    :options="opciones"
    label="nombre"
    :filterable="false"
    multiple
    v-model="seleccionados"
    @search="onSearch"
    @open="buscar"
  >
    <template #no-options>
      {{ cargando ? "Buscando..." : "No se encontraron productos." }}
    </template>
    <template #list-footer>
      <li class="d-flex p-1 gap-1">
        <button type="button" :disabled="pagina <= 1" @click="cambiarPagina(-1)">
          Anterior
        </button>
        <button
          type="button"
          :disabled="pagina >= totalPages"
          @click="cambiarPagina(1)"
        >
          Siguiente
        </button>
      </li>
    </template>
  </vue-select>
</template>

<script lang="ts" setup>
import axios from "axios";
const config = useRuntimeConfig();

const props = defineProps<{ excluirId?: string }>();
const seleccionados = defineModel<any[]>({ default: () => [] });

const resultados: Ref<any[]> = ref([]);
const busqueda = ref("");
const pagina = ref(1);
const totalPages = ref(1);
const cargando = ref(false);
const porPagina = 10;

// Datos antiguos pueden ser objetos completos o strings (importación CSV)
const idDe = (p: any) => (typeof p === "object" && p !== null ? p._id : p);

// Ocultar el propio producto y los ya seleccionados, aunque se vuelvan a buscar
const opciones = computed(() => {
  const excluidos = new Set([
    props.excluirId,
    ...(seleccionados.value || []).map(idDe),
  ]);
  return resultados.value.filter((p) => !excluidos.has(p._id));
});

const buscar = async () => {
  cargando.value = true;
  try {
    const response: any = await axios({
      method: "POST",
      url: `${config.public.apiBase}/productos/busqueda?panel=true&pagina=${pagina.value}&porPagina=${porPagina}`,
      data: { busqueda: busqueda.value },
    });
    // Solo guardar lo necesario, no el documento completo
    resultados.value = (response.data.productos || []).map((p: any) => ({
      _id: p._id,
      nombre: p.nombre,
      slug: p.slug,
      sku: p.sku,
    }));
    totalPages.value = response.data.totalPages || 1;
  } finally {
    cargando.value = false;
  }
};

let timer: any;
const onSearch = (query: string) => {
  busqueda.value = query;
  pagina.value = 1;
  clearTimeout(timer);
  timer = setTimeout(buscar, 300);
};

const cambiarPagina = (delta: number) => {
  pagina.value += delta;
  buscar();
};
</script>
