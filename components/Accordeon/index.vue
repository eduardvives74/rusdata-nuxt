<template>
  <div class="accordeon">
    <button
      class="accordeon__buttton"
      :class="{ accordeon__selected: accActive === true}"
      @click="() => {accActive = !accActive}"
    >
      <div class="title">
        <i v-if="faIcon !== null" :class="faIcon"></i>
        {{ title }}
      </div>
      <i
        class="fa fa-chevron-right open-icon"
        aria-hidden="true"
        :class="{ accordeon__selected: accActive === true }"
      ></i>
    </button>
    <Transition name="slide-fade-top">
      <div v-show="accActive === true" class="accordeon_content">
        <slot></slot>
      </div>
    </Transition>
  </div>
</template>

<script lang="ts" setup>

const props = defineProps({
  isActive: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  faIcon: {
    type: String,
    default: null
  }
})

const { isActive, title, faIcon } = toRefs(props)
const accActive = ref(isActive.value)
</script>

<style lang="scss" scoped>
.accordeon__buttton {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  background-color: transparent;
  color: black;
  .title {
    font-family: $titulos;
    font-weight: 700;
    font-size: 24px;
  }
  .open-icon {
    transition: all 0.4s;
    &.accordeon__selected {
      transform: rotate(90deg);
    }
  }
  &.accordeon__selected,
  &:hover,
  &:focus,
  &:active {
    box-shadow: inset 0 -4.25em 0 0 $primary;
    .open-icon {
      transform: rotate(90deg);
    }
  }
}

.accordeon_content {
  padding: 20px 10px;
}
</style>