<template>
  <div class="d-flex">
    <div class="col-3 px-1">
      <div class="input">
        <label for="">Departamento</label>
        <vue-select :options="departamentos" label="nombre" :reduce="(option: any) => option.id"
          v-model="selectedDepartamento" :clearable="false" />
      </div>
    </div>
    <div class="col-3 px-1">
      <div class="input">
        <label for="">Provincia</label>
        <vue-select :options="provincias" label="nombre" :reduce="(option: any) => option.id"
          v-model="selectedProvincia" :clearable="false" :disabled="!selectedDepartamento" />
      </div>
    </div>
    <div class="col-3 px-1">
      <div class="input">
        <label for="">Distrito</label>
        <vue-select :options="distritos" label="nombre" :reduce="(option: any) => option.id" v-model="selectedDistrito"
          :clearable="false" :disabled="!selectedProvincia" />
      </div>
    </div>
    <div class="col-3 px-1">
      <div class="input">
        <label for="">Ubigeo</label>
        <input type="text" v-model="modelValue.ubigeo" readonly>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>

// Props
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
});

// Referencias reactivas
const ubigeoData = ref([]);
const selectedDepartamento = ref(props.modelValue.departamento || '');
const selectedProvincia = ref(props.modelValue.provincia || '');
const selectedDistrito = ref(props.modelValue.distrito || '');

// Flag para evitar cascada en actualizaciones externas (padre o carga inicial)
const isExternalUpdate = ref(false);

// Computed properties para las opciones de los selects
const departamentos = computed(() => ubigeoData.value);

const provincias = computed(() => {
  if (!selectedDepartamento.value) return [];
  const dep: any = ubigeoData.value.find((d: any) => d.id === selectedDepartamento.value);
  return dep ? dep.provincias : [];
});

const distritos = computed(() => {
  if (!selectedProvincia.value) return [];
  const prov = provincias.value.find((p: any) => p.id === selectedProvincia.value);
  return prov ? prov.distritos : [];
});

// Cuando cambia departamento: seleccionar primera provincia disponible
watch(selectedDepartamento, async () => {
  if (isExternalUpdate.value) return;
  await nextTick();
  selectedProvincia.value = provincias.value[0]?.id ?? '';
});

// Cuando cambia provincia: seleccionar primer distrito disponible
watch(selectedProvincia, async () => {
  if (isExternalUpdate.value) return;
  await nextTick();
  selectedDistrito.value = distritos.value[0]?.id ?? '';
});

// Sincronizar modelValue cuando cambia el distrito
watch(selectedDistrito, (newVal) => {
  if (isExternalUpdate.value) return;
  props.modelValue.departamento = selectedDepartamento.value;
  props.modelValue.provincia = selectedProvincia.value;
  props.modelValue.distrito = newVal;
  props.modelValue.ubigeo = newVal ? newVal.toString() : '';
});

// Sincronizar desde el padre sin disparar cascada
watch(() => props.modelValue, async (newVal) => {
  isExternalUpdate.value = true;
  selectedDepartamento.value = newVal.departamento;
  await nextTick();
  selectedProvincia.value = newVal.provincia;
  await nextTick();
  selectedDistrito.value = newVal.distrito;
  await nextTick();
  isExternalUpdate.value = false;
}, { deep: true });

// Cargar datos de ubigeo y luego aplicar valores del modelValue
onMounted(async () => {
  try {
    ubigeoData.value = await $fetch('/api/ubigeo');
  } catch (error) {
    console.error('Error al cargar ubigeo:', error);
    return;
  }

  isExternalUpdate.value = true;
  selectedDepartamento.value = props.modelValue.departamento;
  await nextTick();
  selectedProvincia.value = props.modelValue.provincia;
  await nextTick();
  selectedDistrito.value = props.modelValue.distrito;
  await nextTick();
  isExternalUpdate.value = false;
});
</script>