<template>
  <div>
    <WebTitulos :titulo="`Mi Cuenta`" />
    <div class="container my-3">
      <div class="d-flex">
        <div class="col-12 col-lg-3">
          <h2 class="mb-2">Mi cuenta</h2>
          <ul class="menu-cuenta">
            <li><NuxtLink to="/mi-cuenta">Mi Cuenta</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta/pedidos">Pedidos</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta">Direcciones</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta">Detalles de la cuenta</NuxtLink></li>
            <li><NuxtLink to="/lista-deseos">Lista de deseos</NuxtLink></li>
            <li><NuxtLink to="/comparar">Lista de comparar</NuxtLink></li>
            <li><NuxtLink to="/mi-cuenta">Cerrar Sesión</NuxtLink></li>
          </ul>
        </div>
        <div class="col-12 col-lg-9">
          <div v-if="authUserData !== null" class="panel-descripcion">
            <p class="mb-1">
              Hola
              <strong
                >{{ authUserData.nombre }} {{ authUserData.apellido }}</strong
              >
              (¿No eres
              <strong
                >{{ authUserData.nombre }} {{ authUserData.apellido }}</strong
              >? <span @click="cerrarSesion()">Cerrar Sesión</span>)
            </p>
            <p>
              Desde el escritorio de tu cuenta puedes ver tus
              <NuxtLink to="/mi-cuenta">pedidos recientes</NuxtLink>, gestionar
              tus
              <NuxtLink to="/mi-cuenta/"
                >direcciones de envío y facturación
              </NuxtLink>
              y <NuxtLink to="/mi-cuenta">editar tu contraseña</NuxtLink> y los
              <NuxtLink to="/mi-cuenta">detalles de tu cuenta.</NuxtLink>
            </p>
          </div>

          <div class="panel">
            <NuxtLink to="/mi-cuenta/pedidos" class="item">
              <i class="far fa-file-invoice-dollar"></i>
              <h4>Pedidos</h4>
            </NuxtLink>
            <div class="item">
              <i class="far fa-map-marked-alt"></i>
              <h4>Direcciones</h4>
            </div>
            <div class="item">
              <i class="far fa-user-cog"></i>
              <h4>Detalles de la cuenta</h4>
            </div>
            <NuxtLink to="/lista-deseos" class="item">
              <i class="far fa-heart"></i>
              <h4>Lista de deseos</h4>
            </NuxtLink>
            <NuxtLink to="/comparar" class="item">
              <i class="far fa-random"></i>
              <h4>Lista de comparar</h4>
            </NuxtLink>
            <div class="item" @click="cerrarSesion()">
              <i class="far fa-portal-exit"></i>
              <h4>Cerrar Sesión</h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { userAuthStore } from "~/store/auth";
const {getAuthData, setAuthData, removeAuthData } = userAuthStore();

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
$div: calc(2rem / 3);

.menu-cuenta {
  a {
    color: inherit;
    text-decoration: none;
    font-weight: 700;
    &:hover {
      color: $primary;
    }
  }
}

.panel-descripcion {
  a {
    color: $primary;
    font-weight: 700;
    text-decoration: none;
    &:hover {
      color: $secondary;
    }
  }
}

.panel {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 3rem;
  .item {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    justify-content: center;
    align-items: center;
    padding: 2rem;
    border: 2px solid rgba($color: #000000, $alpha: 0.2);
    border-radius: 12px;
    width: calc(33.3333% - $div);
    color: inherit;
    text-decoration: none;
    transition: all 0.4s;
    cursor: pointer;
    i {
      font-size: 40px;
    }
    h4 {
      font-size: 30px;
    }
    &:hover {
      background: rgba($color: $primary, $alpha: 0.4);
    }
    @media screen and (max-width: 991px) {
      width: calc(50% - 0.5rem);
    }
    @media screen and (max-width: 767px) {
      width: 100%;
    }
  }
}
</style>