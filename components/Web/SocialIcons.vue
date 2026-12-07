<template>
  <div class="social-icons">
    <a v-if="facebook !== undefined && facebook !== null && facebook !== ''" :href="facebook" class="icon facebook" target="_blank">
      <i class="fab fa-facebook-f"></i>
    </a>
    <a v-if="instagram !== undefined && instagram !== null && instagram !== ''" :href="instagram" class="icon instagram" target="_blank">
      <i class="fab fa-instagram"></i>
    </a>
    <a v-if="whatsapp !== undefined && whatsapp !== null && whatsapp !== ''" :href="whatsapp" class="icon whatsapp" target="_blank">
      <i class="fab fa-whatsapp"></i>
    </a>
  </div>
</template>

<script lang="ts" setup>

const props = defineProps({
  facebook: String,
  instagram: String,
  whatsapp: String
})
</script>

<style lang="scss" scoped>
.social-icons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;

  .icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    font-size: 18px;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.4s;
    &:hover {
      filter: brightness(70%);
      -webkit-filter: brightness(70%);
    }
    &.facebook {
      background-color: #3b5998;
      color: white;
    }
    &.instagram {
      background: #d6249f;
      background: radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%,#d6249f 60%,#285AEB 90%);
      color: white;
    }
    &.whatsapp {
      background-color: #25D366;
      color: white;
    }
  }
}
</style>