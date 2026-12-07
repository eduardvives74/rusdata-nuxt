<template>
  <div class="container-fill">
    <div class="row justify-center full-height px-0">
      <div class="col-12 col-lg-6 centered-content">
        <div class="row justify-center">
          <div class="col-10">
            <LoginForm />
          </div>
        </div>
      </div>
      <div class="col-lg-6 bg-login"></div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { userAuthStore } from "~/store/auth";
import { getPermisos, primeraRutaDisponible } from "~/utils/menuPanel";
const authStore = userAuthStore();
const user = authStore.getAuthData;

// Si ya hay sesión de panel, enviarlo a su primera página disponible (no a /panel
// a ciegas: puede no tener acceso al dashboard).
if (user && user.tipo !== 'cliente' && getPermisos(user).length > 0) {
  await navigateTo(primeraRutaDisponible(user) || '/mi-cuenta')
}
</script>

<style lang="scss" scoped>
.bg-login {
  background: $primary;
  background-image: url('/img/login-bg.jpeg');
}
</style>