<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Editar Usuario</h1>
    </div>
    <div class="panel-box">
      <FormsRegistroUsuario
        v-if="userLoaded"
        :user-data="userData"
        :is-edit-mode="true"
        @userUpdated="handleUserUpdated"
      />

      <div v-if="loading" class="loading-message">
        Cargando datos del usuario...
      </div>

      <div v-if="error" class="error-message">
        {{ errorMessage }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "~/composables/useToast";

// Configuración de la página
definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

// Composables
const config = useRuntimeConfig();
const route = useRoute();
const toast = useToast();

// Variables reactivas
const userId = ref(route.params.id);
const userData = ref(null);
const userLoaded = ref(false);
const loading = ref(true);
const error = ref(false);
const errorMessage = ref("");

// Función para obtener los datos del usuario
const obtenerUsuario = async () => {
  try {
    loading.value = true;
    error.value = false;

    const response = await $fetch(
      `${config.public.apiBase}/usuarios/${userId.value}`,
      {
        method: "GET",
      }
    );

    if (response.code === "USER_NOT_FOUND") {
      error.value = true;
      errorMessage.value = response.message;
      await toast.error(response.message, {
        position: "top-end",
        timer: 4000,
        showCloseButton: true,
      });
    } else {
      userData.value = response;
      userLoaded.value = true;
    }
  } catch (err: any) {
    console.error("Error al obtener usuario:", err);
    error.value = true;

    if (err.status === 404) {
      errorMessage.value = "Usuario no encontrado";
    } else if (err.status === 403) {
      errorMessage.value = "No tienes permisos para ver este usuario";
    } else {
      errorMessage.value = "Error al cargar los datos del usuario";
    }

    await toast.error(errorMessage.value, {
      position: "top-end",
      timer: 4000,
      showCloseButton: true,
    });
  } finally {
    loading.value = false;
  }
};

// Manejar actualización exitosa del usuario
const handleUserUpdated = async (updatedUser: any) => {
  await toast.success(
    `Usuario ${updatedUser.nombre} actualizado exitosamente`,
    {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    }
  );

  // Opcional: redirigir a la lista de usuarios
  // await navigateTo('/panel/usuarios')
};

// Cargar datos del usuario al montar el componente
onMounted(() => {
  obtenerUsuario();
});
</script>

<style scoped>
.loading-message {
  text-align: center;
  padding: 2rem;
  color: #6c757d;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  padding: 1rem;
  border-radius: 4px;
  border: 1px solid #f5c6cb;
  margin-top: 1rem;
}
</style>
