<template>
  <div class="container py-5">
    <div v-if="productos !== undefined && productos.length > 0" class="row">
      <div class="col-12">
        <h1 class="titulo mb-2">
          Lista de comparar
        </h1>
      </div>
      <div v-for="producto in productos" :key="producto.id" class="col-12 col-md-6 col-lg-3 px-1">
        <butto class="btn btn-danger" @click="quitarComparar(producto)">
          <i class="fa fa-times" aria-hidden="true"></i>
          <span>Quitar</span>
        </butto>
        <WebTarjetaProducto :producto="producto" />
      </div>
    </div>
    <div v-else class="row">
      <div class="col-12 d-flex flex-column align-center">
        <div class="icono">
          <i class="fas fa-random"></i>
        </div>
        <h1 class="titulo mt-2">
          La lista de comparar esta vacia.
        </h1>
        <NuxtLink class="btn mt-2" to="/tienda">
          Volver a la tienda
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { productosStore } from "~/store/productos";
const { getComparar, quitarComparar } =  productosStore();

const productos = getComparar
</script>

<style lang="scss" scoped>
.icono {
  font-size: 120px;
}
</style>