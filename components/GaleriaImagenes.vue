<template>
  <div class="galeria-imagenes">
    <Carousel id="gallery" :items-to-show="1" :wrap-around="false" v-model="currentSlide">
      <Slide v-for="(imagen, index) in lista" :key="index">
        <ZoomOnHover :imgNormal="imagen.url" :imgZoom="imagen.url" class="img-fluid carousel__item" />
      </Slide>
      <template #addons>
        <Navigation v-if="lista.length > 1" />
      </template>
    </Carousel>

    <Carousel id="thumbnails" :items-to-show="4" snapAlign="start" v-model="currentSlide" :wrapAround="false"
      ref="carousel">
      <Slide v-for="(imagen, index) in lista" :key="index">
        <img :src="imagen.url" :alt="imagen.alt" @click="slideTo(index)" class="img-fluid carousel__item"
          :class="currentSlide === index ? 'active-slide' : ''" />
      </Slide>
      <template #addons>
        <Navigation v-if="lista.length > 4" />
      </template>
    </Carousel>
  </div>
</template>

<script lang="ts" setup>
import { defineComponent } from 'vue'
import { Carousel, Navigation, Pagination, Slide } from 'vue3-carousel'

import 'vue3-carousel/dist/carousel.css'

const currentSlide = ref(0)

const props = defineProps(['imagenes'])

// Sin imágenes válidas → placeholder, si no el carrusel solo muestra las flechas
const lista = computed(() => {
  const validas = (props.imagenes ?? []).filter((i: any) => i?.url)
  return validas.length ? validas : [{ url: '/img/placeholder.webp', alt: 'Sin imagen' }]
})

const slideTo = (val: number) => {
  currentSlide.value = val
}

</script>

<style lang="scss" scoped>
:deep() {
  #thumbnails {
    margin-top: 0.75rem;

    .carousel__slide {
      padding: 0 0.25rem;
    }

    .carousel {
      &__slide {
        .carousel__item {
          opacity: 0.6;
          transition: all 0.4s;

          &.active-slide {
            opacity: 1;
          }
        }
      }
    }
  }
}
</style>