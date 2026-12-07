<template>
  <div>
    <h2 class="titulo">
      Categorias
    </h2>
    <nav>
      <WebCategoriasDropdownItems v-for="(item, index) in categorias" :key="index"  :items="item" urlPrefix="/categoria-producto" />
    </nav>
  </div>
</template>

<script lang="ts" setup>
import axios from 'axios';
const config = useRuntimeConfig();

const categorias : any = ref([])

// Obtener Categorias
const getCategorias = async function () {
  const response: any = await axios(`${config.public.apiBase}/productos/categorias/anidadas`, {
    method: "GET",
  })
  categorias.value = response.data
}
getCategorias()
</script>

<style lang="scss" scoped>
.titulo {
  margin-bottom: 1.5rem;
  font-size: 35px;
}
nav {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
</style>