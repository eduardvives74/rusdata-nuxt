<template>
  <div class="slider-principal">
    <Carousel v-bind="slideConfig" v-model="currentSlide">
      <Slide v-for="(imagen, index) in galleryImages" :key="index">
        <NuxtLink :to="imagen.link ? imagen.link : '#'" :target="imagen.newTab ? '_blank' : '_self'">
          <NuxtImg v-if="imagen.url" provider="localProvider" :src="imagen.url" class="img-fluid"
            :placeholder="[50, 25, 75, 5]" fit="contain" loading="lazy" width="100%" height="auto" format="webp"
            background="white" />
          <span v-else>
            {{ imagen.nombre !== undefined ? imagen.nombre : '' }}
          </span>
        </NuxtLink>
      </Slide>
      <template #addons>
        <Navigation />
        <Pagination />
      </template>
    </Carousel>
  </div>
</template>

<script lang="ts" setup>
import { Carousel, Navigation, Pagination, Slide } from 'vue3-carousel'
import 'vue3-carousel/dist/carousel.css'

const slideConfig = {
  'wrap-around': true,
  'items-to-show': 1,
  'snap-align': "start",
  autoplay: 3000,
  pauseAutoplayOnHover: true
}

const currentSlide = ref(0)
const slideTo = (val: number) => {
  currentSlide.value = val
}

const galleryImages = ref([]);
const loadImages = async () => {
  try {
    const data: any = await $fetch('/api/configuracion/slider-principal');
    if (!data.error && data.valores && data.valores.imagenes) {
      galleryImages.value = data.valores.imagenes;
    }
  } catch (error) {
    console.error('Error loading images:', error);
  }
};

loadImages()
</script>

<style lang="scss" scoped>
:deep() {
  .carousel {
    &__slide {
      a {
        width: 100%;
        height: 100%; 

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }
    }

    &__prev,
    &__next {
      box-sizing: content-box;
      display: flex;
      justify-content: center;
      align-items: center;
      width: 50px;
      height: 50px;
      top: calc(50% - 1.5rem - 15px);
      font-size: 50px;
      color: $primary;
      z-index: 10;
      transition: all .5s;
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