<template>
  <vue-select
    :options="opciones"
    :filterable="false"
    :get-option-label="etiquetaFn"
    :model-value="null"
    :placeholder="placeholder"
    @search="onSearch"
    @update:model-value="(c: any) => c && emit('seleccionar', c)"
  >
    <template #no-options>Escribe al menos 2 letras para buscar...</template>
  </vue-select>
</template>

<script lang="ts" setup>
import axios from "axios";

const props = defineProps<{
  placeholder?: string;
  tipoDocumento?: string; // filtra por tipo guardado, ej: "RUC"
  endpoint?: string; // por defecto busca en clientes
  etiqueta?: (registro: any) => string;
}>();

const emit = defineEmits<{ (e: "seleccionar", registro: any): void }>();

const config = useRuntimeConfig();
const opciones = ref<any[]>([]);

const etiquetaFn = (r: any) =>
  props.etiqueta ? props.etiqueta(r) : `${r.nombre} — ${r.tipoDocumento ?? ""} ${r.documento}`;

let debounce: any = null;
const onSearch = (search: string, loading: any) => {
  clearTimeout(debounce);
  if (search.length < 2) return;
  debounce = setTimeout(async () => {
    loading(true);
    try {
      const { data } = await axios.get(
        `${config.public.apiBase}${props.endpoint ?? "/cliente"}`,
        { params: { q: search, tipoDocumento: props.tipoDocumento } },
      );
      opciones.value = Array.isArray(data) ? data : [];
    } finally {
      loading(false);
    }
  }, 300);
};
</script>
