<template>
  <div id="loginForm">
    <h1 class="titulo">Iniciar Sesión</h1>
    <form action="#" class="form" @submit.prevent="login()">
      <div class="input">
        <label for="email">Usuario / Correo</label>
        <input name="email" type="text" v-model="user.correo" />
      </div>
      <div class="input">
        <label for="password">Contraseña</label>
        <input name="password" type="password" v-model="user.pswd" />
      </div>
      <div class="input-checkbox">
        <input type="checkbox" name="remember" v-model="recordarContrasenia">
        <label for="checkbox">Recordar Contraseña</label>
      </div>
      <div class="d-flex justify-center">
        <button class="btn" type="submit">Ingresar <i class="fa fa-key" aria-hidden="true"></i></button>
      </div>
    </form>
    <transition name="fade-in" mode="out-in">
      <div v-if="error" class="error-message">
        {{ errorMessage }}
      </div>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import { userAuthStore } from "~/store/auth";
import { userLogin, signinResponse } from "~/types/usuario";

const route = useRoute()
const config = useRuntimeConfig();

const authStore = userAuthStore();
const { setAuthData } = authStore;

const user: userLogin = {
  correo: "",
  pswd: "",
};

const error = ref(false)
const errorMessage = ref('')
const recordarContrasenia = ref(false)

async function login() {
  // Resetear estado de error en cada intento
  error.value = false
  errorMessage.value = ''

  try {
    const result: signinResponse = await $fetch(`${config.public.apiBase}/login`, {
      method: "POST",
      body: {
        ...user,
        remember: recordarContrasenia.value
      },
      ignoreResponseError: true, // manejamos el error nosotros, no lanzar
    });

    if (result && result.error === false) {
      const authData = useCookie('authData', {
        maxAge: result.remember ? 30 * 24 * 60 * 60 : undefined, // 30 days if remember is true, session cookie otherwise
        path: '/'
      })
      authData.value = JSON.stringify(result.usuario)

      setAuthData(result.usuario);
      // Asegurar que la cookie se escriba antes de navegar (el middleware la lee)
      await nextTick()

      const r = route.query.r?.toString()
      const redirectPath = r && r !== '/panel/login' ? decodeURIComponent(r) : '/panel'
      // Carga completa: evita que la vista SPA quede en el login y garantiza
      // que la cookie viaje al servidor para el SSR del destino.
      window.location.assign(redirectPath)
    } else {
      error.value = true
      errorMessage.value = result?.message ? result.message : 'La combinación de usuario y contraseña ingresada no existe.'
    }
  } catch (e: any) {
    error.value = true
    errorMessage.value = e?.data?.message || 'Se ha producido un error. Intente nuevamente'
  }
}

const authUserData = computed(() => authStore.getAuthData);
</script>

<style lang="scss" scoped>
#loginForm {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3rem 3rem 6rem;

  .titulo {
    text-transform: uppercase;
  }

  .form {
    width: 100%;
    max-width: 600px;
    align-items: center;
    margin-top: 2rem;
  }
}
</style>