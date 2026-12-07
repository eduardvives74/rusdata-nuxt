<template>
  <div class="etiqueta" :style="styles" :class="[customClass]">
    <span>
      {{ label }}
    </span>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  variant: String,
  color: String,
  background: String,
  borderColor: String,
  borderWidth: String,
  borderStyle: String,
  borderUnit: String,
  borderRadius: String,
  borderRadiusUnit: String,
})

const {
  color,
  variant,
  background,
  borderColor,
  borderWidth,
  borderStyle,
  borderUnit,
  borderRadius,
  borderRadiusUnit,
} = toRefs(props)

const styles: any = {}
const customClass = ref('')

if (color?.value !== undefined) {
  styles['color'] = `${color?.value}`
}

if (background?.value !== undefined) {
  styles['background'] = `${background?.value}`
}

if (borderWidth?.value !== undefined) {
  styles['border-width'] = `${borderWidth?.value}${borderUnit?.value !== undefined ? borderUnit?.value : 'px'}`
}

if (borderStyle?.value !== undefined) {
  styles['border-style'] = `${borderStyle?.value}`
}

if (borderColor?.value !== undefined) {
  styles['border-color'] = `${borderColor?.value}`
}

if (borderRadius?.value !== undefined) {
  styles['border-radius'] = `${borderRadius?.value}${borderRadiusUnit?.value !== undefined ? borderRadiusUnit?.value : 'px'}`
}

switch (variant?.value) {
  case 'success':
    customClass.value = 'success'
    break;
  case 'warning':
    customClass.value = 'warning'
    break;
  case 'danger':
    customClass.value = 'danger'
    break;
  case 'white':
    customClass.value = 'white'
    break;
  case 'black':
    customClass.value = 'black'
    break;
  case 'secondary':
    customClass.value = 'secondary'
    break;

  default:
    customClass.value = 'default'
    break;
}
</script>

<style lang="scss" scoped>
.etiqueta {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 4px 15px;
  font-size: 12px;
  font-weight: 700;

  &.default {
    border-color: $primary;
    background-color: rgba($color: $primary, $alpha: 0.7);
    color: white;
    transition: all .4s;

    &:hover {
      background-color: $primary;
    }
  }

  &.secondary {
    border-color: $secondary;
    background-color: rgba($color: $secondary, $alpha: 0.7);
    color: white;
    transition: all .4s;

    &:hover {
      background-color: $secondary;
    }
  }

  &.success {
    border-color: #00c200;
    background-color: rgba($color: #00c200, $alpha: 0.7);
    color: white;
    transition: all .4s;

    &:hover {
      background-color: #00c200;
    }
  }

  &.warning {
    border-color: #ffdd00;
    background-color: rgba($color: #ffdd00, $alpha: 0.7);
    color: black;
    transition: all .4s;

    &:hover {
      background-color: #ffdd00;
    }
  }

  &.danger {
    border-color: red;
    background-color: rgba($color: red, $alpha: 0.7);
    color: white;
    transition: all .4s;

    &:hover {
      background-color: red;
    }
  }

  &.white {
    border-color: black;
    background-color: rgba($color: white, $alpha: 0.7);
    color: black;
    transition: all .4s;

    &:hover {
      background-color: white;
    }
  }

  &.black {
    border-color: black;
    background-color: rgba($color: black, $alpha: 0.7);
    color: white;
    transition: all .4s;

    &:hover {
      background-color: black;
    }
  }
}
</style>