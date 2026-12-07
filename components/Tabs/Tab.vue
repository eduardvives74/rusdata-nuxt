

<template>
  <Transition name="fade-in">
    <div v-show="selectedTab == title" class="tab">
      <slot></slot>
    </div>
  </Transition>
</template>

<script lang="ts" setup>
import { inject } from 'vue'
const selectedTab = inject('selectedTab')

const props = defineProps({
  title: {
    type: String,
    default: 'Tab'
  },
  faIcon: {
    type: String,
    default: null
  },
})

</script>