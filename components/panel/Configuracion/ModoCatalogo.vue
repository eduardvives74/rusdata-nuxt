<template>
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12">
        <h2>Modo Catalogo</h2>
      </div>
      <div class="col-12 py-1">
        <Toggle
              :label="`¿Modo Catalogo?`"
              v-model:checked="modoCatalogo"
            />
      </div>
      <div class="col-12">
        <button @click.prevent="guardar()">Guardar</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import { onMounted, onActivated } from 'vue'
const emit = defineEmits(["addCategoria", "option:created"]);
import { useToast } from '~/composables/useToast'
const toast = useToast()

const config = useRuntimeConfig();

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const modoCatalogo = ref(false);

const getConfiguracion = async () => {
  try {
    const response: any = await axios(
      `${config.public.apiBase}/configuracion/modo-catalogo`,
      {
        method: "GET",
      }
    );

    if (!response.data.error) {
      modoCatalogo.value = response.data.valores.modoCatalogo;
    }
  } catch (error) {
    console.error('Error al obtener configuración:', error);
  }
};

onMounted(() => {
  getConfiguracion();
});

onActivated(() => {
  getConfiguracion();
});

const guardar = async () => {
  const response: any = await axios(
    `${config.public.apiBase}/configuracion/modo-catalogo`,
    {
      method: "POST",
      data: {
        valores: {
          modoCatalogo: modoCatalogo.value,
        },
      },
    }
  );
  if (!response.data.error) {
    await toast.success(response.data.message, {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
  } else {
    await toast.error(response.data.message, {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    })
  }
};
</script>