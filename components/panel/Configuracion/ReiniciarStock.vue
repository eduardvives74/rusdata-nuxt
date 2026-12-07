<template>
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12">
        <h2>Reiniciar Stock</h2>
      </div>
      <div class="col-12 py-1">
        <p>Pone en 0 la cantidad en inventario de <strong>todos</strong> los productos. Esta acción no se puede deshacer.</p>
      </div>
      <div class="col-12">
        <button class="btn btn-danger" :disabled="cargando" @click.prevent="reiniciar()">
          {{ cargando ? "Reiniciando..." : "Reiniciar stock" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";
import { useToast } from '~/composables/useToast'
const toast = useToast()

const config = useRuntimeConfig();
const cargando = ref(false);

const reiniciar = async () => {
  const result = await Swal.fire({
    title: "¿Reiniciar el stock de todos los productos?",
    text: "La cantidad en inventario de todos los productos quedará en 0.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: "Sí, reiniciar",
    cancelButtonText: "Cancelar",
  });
  if (!result.isConfirmed) return;

  cargando.value = true;
  try {
    const response: any = await axios(`${config.public.apiBase}/stock/reiniciar`, { method: "POST" });
    if (!response.data.error) {
      await toast.success(response.data.message, { position: 'top-end', timer: 3000, showCloseButton: true })
    } else {
      await toast.error(response.data.message, { position: 'top-end', timer: 3000, showCloseButton: true })
    }
  } catch (error) {
    console.error(error);
    await toast.error("No se pudo reiniciar el stock.", { position: 'top-end', timer: 3000, showCloseButton: true })
  }
  cargando.value = false;
};
</script>
