<template>
  <WebTitulos titulo="Registrarse" />
  <div class="container py-3">
    <div class="d-flex">
      <div
        class="col-12 col-lg-6 d-flex flex-column align-center justify-center gap-2 text-center"
      >
        <h2>Registrarse</h2>
        <form @submit.prevent="crearUsuario()" class="col-12 col-lg-8">
          <div class="input">
            <label for="">Correo Electrónico *</label>
            <input type="text" v-model="user.correo" />
          </div>
          <div class="input">
            <label for="">Contraseña *</label>
            <input type="password" v-model="user.pswd" />
          </div>
          <button class="col-12">Registrarse</button>
        </form>
        <transition name="fade-in" mode="out-in">
          <div v-if="error" class="error-message mt-1">
            {{ errorMessage }}
          </div>
        </transition>
        <transition name="fade-in" mode="out-in">
          <div v-if="success" class="success-message">
            {{ successMessage }}
          </div>
        </transition>
      </div>
      <div
        class="col-12 col-lg-6 d-flex flex-column align-center justify-center gap-2 text-center"
      >
        <h2>Ingresar</h2>
        <p>
          Registrarse en este sitio le permite acceder al estado e historial de
          sus pedidos. Simplemente complete los campos a continuación, y
          obtendremos una nueva cuenta configurada para usted en poco tiempo.
          Solo le pediremos la información necesaria para que el proceso de
          compra sea más rápido y fácil.
        </p>
        <button class="btn btn-alt" @click="mostrarLogin()">Acceder</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
const { $event } = useNuxtApp();

const config = useRuntimeConfig();

const user: any = {
  correo: "",
  pswd: "",
};
const error = ref(false);
const errorMessage = ref("");
const success = ref(false);
const successMessage = ref("");

const mostrarLogin = () => {
  $event("mostrarLogin");
};

const crearUsuario = async () => {
  let response: any = "";
  response = await axios(`${config.public.apiBase}/usuarios/cliente`, {
    method: "POST",
    data: user,
  });

  error.value = false
  success.value = false
  
  if (response.data.error) {
    error.value = true
    errorMessage.value = response.data.message
  } else {
    success.value = true
    successMessage.value = response.data.message
  }
};
</script>

<style lang="scss" scoped>
h2 {
  font-size: 38px;
}
</style>