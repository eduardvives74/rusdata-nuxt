<template>
  <div class="panel-box mb-2 d-flex align-center justify-between">
    <button class="btn-menu hide-pc" aria-label="Abrir menú" @click="menuAbierto = !menuAbierto">
      <i :class="menuAbierto ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'"></i>
    </button>
    <button @click="cerrarSesion">Cerrar Sesión</button>
  </div>
</template>

<script lang="ts" setup>
import { userAuthStore } from "~/store/auth";
const {getAuthData, setAuthData, removeAuthData } = userAuthStore();

const menuAbierto = useState('panelMenuAbierto', () => false)

const authUserData = computed(() => getAuthData);
const config = useRuntimeConfig();
const cerrarSesion = async () => {
  // Cerrar la sesión del servidor; si falla, igual se limpia la UI
  await $fetch(`${config.public.apiBase}/logout`, { method: 'POST' }).catch(() => {})
  removeAuthData()
  await navigateTo('/')
}
</script>

<style lang="scss" scoped>
.btn-menu {
  padding: 0.5rem 0.9rem;
  font-size: 1.1rem;
  margin-right: auto;
}
</style>
