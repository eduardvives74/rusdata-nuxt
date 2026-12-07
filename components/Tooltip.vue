<template>
  <div class="tooltip" :style="{ 
    '--background-color': backgroundColor,
    '--label-color': labelColor, 
    '--font-size': fontSize, 
    }">
    <div class="label">
      {{ label }}
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  backgroundColor: String,
  labelColor: String,
  fontSize: String,
})
</script>

<style lang="scss" scoped>
.tooltip {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  .label {
    position: absolute;
    top: 0;
    left: 50%;
    padding: 5px;
    border-radius: 7px;
    width: max-content;
    max-width: 200px;
    background: var(--background-color, #000);
    font-size: var(--font-size, 10px);
    color: var(--label-color, #FFF);
    opacity: 0;
    transform: translate(-50%, calc(-100% - 6px));
    transition: all 0.3s;
    &::after {
      content: '';
      position: absolute;
      top: calc(100% - 1px);
      left: calc(50% - 6px);
      width: 0; 
      height: 0; 
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 6px solid var(--background-color, #000);
    }
  }
  &:hover {
    .label {
      opacity: 1;
    }
  }
}
</style>