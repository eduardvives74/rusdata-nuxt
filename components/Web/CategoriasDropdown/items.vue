<template>
  <div class="dropdown-item">
    <div class="dropdown-title">
      <NuxtLink :to="items.slug !== undefined ? `${urlPrefix}/${items.slug}` : ''">
        {{ items.nombre }}
      </NuxtLink>
      <button v-if="items.childrens !== undefined && items.childrens.length > 0" class="btn" :class="showDropdown ? 'mostrando' : ''" @click.prevent="() => { showDropdown = !showDropdown }">
        <i  class="fa fa-chevron-right arrow"
          aria-hidden="true"></i>
      </button>
    </div>
    <div v-if="items.childrens !== undefined && items.childrens.length > 0" class="sub-dropdown" :class="showDropdown ? 'mostrando' : ''">
      <WebCategoriasDropdownItems v-for="(subItem, index) in items.childrens" :key="index" :items="subItem"
        :urlPrefix="`${urlPrefix}/${items.slug}`" />
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps(['items', 'urlPrefix'])
const showDropdown = ref(false)
</script>

<style lang="scss" scoped>
.dropdown-item {
  .dropdown-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    a {
      width: 70%;
      word-wrap: break-word;
      text-decoration: none;
      color: inherit;
    }
    .btn {
      padding: 10px;
      i {
        transition: all 0.4s;
      }
      &.mostrando {
        i {
          transform: rotate(90deg);
        }
      }
    }
  }
  .sub-dropdown {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding-left: 1rem;
    height: 0;
    overflow: hidden;
    visibility: hidden;
    z-index: -1;
    opacity: 0;
    transition: all 0.4s cubic-bezier(0.93, 0.88, 0.1, 0.8);
    &.mostrando {
      margin-top: 0.5rem;
      height: auto;
      visibility: visible;
      opacity: 1;
    }
  }
}
</style>