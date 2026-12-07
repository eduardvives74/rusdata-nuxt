<template>
  <Carousel  :wrap-around="true">
    <Slide v-for="(imagen, index) in imagenes" :key="index">
      <a v-if="hasLinks" :href="imagen.enlace">
        <img :src="imagen.imagen.url" :alt="imagen.imagen.alt" class="img-fluid" />
      </a>
      <img v-else :src="imagen.url" :alt="imagen.alt" class="img-fluid" />
    </Slide>

    <template #addons>
      <Navigation />
      <Pagination />
    </template>
  </Carousel>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { Carousel, Navigation, Pagination, Slide } from 'vue3-carousel'

import 'vue3-carousel/dist/carousel.css'

export default defineComponent({
  name: 'Sliders',
  components: {
    Carousel,
    Slide,
    Pagination,
    Navigation,
  },
  props: {
    imagenes: {
      type: Array,
      default: null,
    },
    hasLinks: {
      type: Boolean,
      default: false,
    },
    hasMovil: {
      type: Boolean,
      default: false,
    },
  },
})
</script>

<style lang="scss" scoped>
:deep() {
  .carousel {
    &__slide {
      a {
        width: 100%;
        img {
          width: 100%;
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