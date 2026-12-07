<template>
  <button
    v-if="authUserData === null"
    class="btn btn-alt login-btn" aria-label="Iniciar sesión"
    @click="mostrarLogin()"
  >
    <span>Iniciar Sesión / Registrarse</span>
    <i class="fa fa-user" aria-hidden="true"></i>
  </button>
  <NuxtLink v-if="authUserData !== null" to="/mi-cuenta" class="btn btn-alt" aria-label="Mi cuenta">
    Mi Cuenta
  </NuxtLink>

  <transition
    name="fade-in-fast"
    mode="in-out"
    :onAfterEnter="
      (el) => {
        slideLogin = true;
      }
    "
    :onBeforeLeave="
      (el) => {
        slideLogin = false;
      }
    "
  >
    <div v-if="showLogin" class="usuario-sidebar">
      <div class="empty-space" @click="cerrarLogin()"></div>
      <transition name="slide-right" mode="in-out">
        <div class="login" v-if="slideLogin">
          <div class="header">
            <h2>Iniciar Sesión</h2>
            <button class="btn-transparent" @click="cerrarLogin()">
              <i class="fas fa-times"></i>
              <span>Cerrar</span>
            </button>
          </div>

          <form @submit.prevent="login()" class="mt-2 px-2">
            <div class="input">
              <label for="">Correo Electrónico *</label>
              <input type="text" v-model="user.correo" />
            </div>
            <div class="input">
              <label for="">Contraseña *</label>
              <input type="password" v-model="user.pswd" />
            </div>
            <button class="col-12">Ingresar</button>
            <div class="d-flex align-center justify-between mt-1">
              <div class="input-checkbox mb-0">
                <input
                  type="checkbox"
                  name=""
                  id=""
                  v-model="recordarContrasenia"
                />
                <label for="">Acuérdate de mí</label>
              </div>
              <NuxtLink to="/recuperar-clave" class="recuperar-clave">
                Recuperar clave
              </NuxtLink>
            </div>
            <transition name="fade-in" mode="out-in">
              <div v-if="error" class="error-message mt-1">
                {{ errorMessage }}
              </div>
            </transition>
          </form>

          <div class="no-cuenta mt-2">
            <i class="far fa-user" aria-hidden="true"></i>
            <p class="bold">¿No tienes cuenta todavia?</p>
            <NuxtLink to="/registrarse" class="btn" v-on:click="cerrarLogin()">CREAR UNA CUENTA</NuxtLink>
          </div>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script lang="ts" setup>
import { userAuthStore } from "~/store/auth";
import { userLogin, signinResponse } from "~/types/usuario";
const { $listen } = useNuxtApp();

const config = useRuntimeConfig();

const authStore = userAuthStore();
const { setAuthData } = authStore;

const showLogin = ref(false);
const slideLogin = ref(false);
const user: userLogin = {
  correo: "",
  pswd: "",
};
const error = ref(false);
const errorMessage = ref("");
const recordarContrasenia = ref(false);

const mostrarLogin = () => {
  showLogin.value = true;
};

const cerrarLogin = () => {
  showLogin.value = false;
};

$listen("mostrarLogin", () => {
  mostrarLogin();
});

async function login() {
  const result: signinResponse = await $fetch(
    `${config.public.apiBase}/login`,
    {
      method: "POST",
      body: {
        ...user,
        remember: recordarContrasenia.value,
      },
      async onResponse({ response }) {
        if (
          response.status === 400 ||
          response.status === 404 ||
          response.status === 500
        ) {
          error.value = true;
          errorMessage.value = response._data.message;
        }
      },
    }
  );

  if (result.error === false) {
    if (result.remember) {
      const authData = useCookie("authData");
      authData.value = JSON.stringify(result.usuario);
    }
    setAuthData(result.usuario);
    showLogin.value = false
    await navigateTo("/mi-cuenta");
  } else {
    error.value = true;
    errorMessage.value = result.message
      ? result.message
      : "Se ha producido un error. Intente nuevamente";
  }
}

const authUserData = computed(() => authStore.getAuthData);
</script>

<style lang="scss" scoped>
.login-btn {
  height: 100%;
  border: 0;

  i {
    display: none;
   @media screen and (max-width: 768px) {
    display: block;
   } 
  }

  span {
    @media screen and (max-width: 768px) {
      display: none;
    }
  }
  &:focus,
  &:hover {
    box-shadow: inset 0 -4.25em 0 0 #ff6900;
  }
}

.recuperar-clave {
  color: $primary;
}

.usuario-sidebar {
  display: flex;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba($color: #000000, $alpha: 0.4);
  z-index: 1000;

  .empty-space {
    width: stretch;
    height: 100%;
    @media screen and (max-width: 768px) {
      display: none;
    }
  }

  .login {
    width: 100%;
    max-width: 360px;
    height: 100%;
    float: right;
    background: white;
    display: flex;
    flex-direction: column;
    z-index: 1010;
    @media screen and (max-width: 768px) {
      max-width: 100%;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 20px;
      border-bottom: 2px solid rgba($color: #000000, $alpha: 0.2);
    }

    .no-cuenta {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      margin-top: 1rem;

      i {
        font-size: 90px;
      }
    }
  }
}
</style>