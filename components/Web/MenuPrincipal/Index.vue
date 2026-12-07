<template>
  <nav class="nav">
    <div v-if="menuRoutes.length > 0" class="menu-container">
      <WebMenuPrincipalItem :items="normalizedData" v-model:topMenu="topMenuValue" />
    </div>
  </nav>
</template>

<script lang="ts" setup>
import { toRefs, ref } from 'vue'

const props = defineProps({
  menuRoutes: {
    type: Array<any>,
    default: []
  }
})

const { menuRoutes } = toRefs(props)

const topMenuValue = ref(0)

// Función para construir la URL de categoría recursivamente
function buildCategoryUrl(item: any, parentUrl = '', prefix = '') {
  if (!item.slug || item.slug === '#') return item.url;

  // Si es una categoría (comienza con /categoria/)
  if (item.slug) {
    return parentUrl
      ? `${parentUrl}${item.slug}/`
      : `${prefix}/${item.slug}/`;
  }

  return item.url;
}

// Función para normalizar los datos y actualizar las URLs
function normalizeData(item: any, parentUrl = ''): any {
  if (Array.isArray(item)) {
    return item.map(child => normalizeData(child, parentUrl));
  }

  if (typeof item === 'object' && item !== null) {
    let newUrl = buildCategoryUrl(item, parentUrl);

    let normalized = {
      url: newUrl,
      label: item.label || item.nombre || '',
      miniatura: item.miniatura?.url || item.icon || '',
      childrens: [],
      class: item.class || '',
      icono: item.icono || '',
    };

    if (item.childrens && Array.isArray(item.childrens)) {
      newUrl = buildCategoryUrl(item, parentUrl, '/categoria-producto');
      normalized.url = newUrl;
      normalized.childrens = item.childrens.map((child: any) =>
        normalizeData(child, newUrl && newUrl !== '#' ? newUrl : '')
      );
    }

    if (item.categorias && Array.isArray(item.categorias)) {
      newUrl = buildCategoryUrl(item, parentUrl, '/marca-producto');
      normalized.url = newUrl;
      normalized.childrens = item.categorias.map((child: any) =>
        normalizeData(child, newUrl && newUrl !== '#' ? newUrl : '')
      );
    }

    return normalized;
  }

  return item;
}

const normalizedData = computed(() => normalizeData(menuRoutes.value));
</script>

<style lang="scss" scoped>
.nav {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .menu-container {
    display: flex;
  }
}
</style>