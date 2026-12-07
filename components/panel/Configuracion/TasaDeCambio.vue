<template>
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12">
        <h2>Tasa de Cambio</h2>
      </div>
      <div class="col-12 py-1">
        <input type="number" name="" id="" step="0.01" v-model="tasaCambio" />
      </div>
      <div class="col-12">
        <button @click.prevent="guardarTasaCambio()">Guardar Tasa</button>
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

const tasaCambio = ref(0);

const getTasaCambio = async () => {
  try {
    const response: any = await axios(
      `${config.public.apiBase}/configuracion/tasa-cambio`,
      {
        method: "GET",
      }
    );

    if (!response.data.error) {
      tasaCambio.value = response.data.valores.tasa;
    }
  } catch (error) {
    console.error('Error al obtener tasa de cambio:', error);
  }
};

onMounted(() => {
  getTasaCambio();
});

onActivated(() => {
  getTasaCambio();
});

const guardarTasaCambio = async () => {
  try {
    const response: any = await axios(
      `${config.public.apiBase}/configuracion/tasa-cambio`,
      {
        method: "POST",
        data: {
          valores: {
            tasa: tasaCambio.value,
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
  } catch (error) {
    console.error('Error al guardar tasa de cambio:', error);
    await toast.error('Error de conexión al guardar', {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    });
  }
};
</script>