<template>
  <div>
    <Carousel :wrap-around="true" :items-to-show="8" snap-align="start">
      <Slide v-for="(marca, index) in marcas" :key="index">
        <NuxtLink :to="marca.slug !== undefined ? `/tienda/?marca=${marca.slug}` : '#'">
          <NuxtImg v-if="marca.miniatura !== undefined && marca.miniatura.url !== undefined" provider="localProvider"
            :src="marca.miniatura.url" class="img-fluid" :placeholder="[50, 25, 75, 5]" width="156" height="52"
            fit="contain" loading="lazy" format="webp" background="white" />
          <span v-else>
            {{ marca.nombre !== undefined ? marca.nombre : '' }}
          </span>
        </NuxtLink>
      </Slide>

      <template #addons>
        <Navigation />
      </template>
    </Carousel>
  </div>
</template>

<script lang="ts" setup>
import { defineComponent } from 'vue'
import { Carousel, Navigation, Pagination, Slide } from 'vue3-carousel'
import 'vue3-carousel/dist/carousel.css'

const marcas: any = ref([])

async function getAtributos() {
  const data: any = await $fetch('/api/atributo/marca');
  marcas.value = data.items ? data.items : []
}
getAtributos()
</script>

<style lang="scss" scoped>
:deep() {
  .carousel {
    padding: 30px 0;
    background: #f9f9f9;

    &__slide {
      a {
        width: 100%;

        img {
          width: 200px;
          height: 52px;
          object-fit: contain;
        }
      }

      img {
        opacity: .5;
        filter: grayscale(100%);
        background: white;
        transition: filter .3s ease, opacity .3s ease;
      }

      &:hover {
        img {
          opacity: 1;
          filter: grayscale(0);
        }
      }
    }

    &__prev,
    &__next {
      box-sizing: content-box;
      width: 50px;
      height: 50px;
      font-size: 50px;
      color: $primary
    }

    &__pagination-button {
      &::after {
        background-color: $secondary;
      }

      &--active {
        &::after {
          background-color: $primary;
        }
      }
    }
  }
}
</style>