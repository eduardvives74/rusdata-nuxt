<template>
  <aside class="rus-rail">
    <nav ref="navigation" class="rus-rail__nav" aria-label="Navegación principal" @keydown.esc="closeFromKeyboard">
      <div v-for="item in menu" :key="item.label" class="rus-rail__item">
        <NuxtLink
          v-if="item.to"
          :to="item.to"
          class="rus-rail__control"
          exact-active-class="is-active"
          :aria-label="item.label"
          :title="item.label"
        >
          <i :class="item.icon" aria-hidden="true"></i>
        </NuxtLink>
        <template v-else>
          <button
            type="button"
            class="rus-rail__control"
            :aria-label="item.label"
            :title="item.label"
            :aria-expanded="openPanel === item.id"
            :aria-controls="item.id"
            @click="openPanel = openPanel === item.id ? null : item.id"
          >
            <i :class="item.icon" aria-hidden="true"></i>
          </button>
          <div v-show="openPanel === item.id" :id="item.id" class="rus-rail__panel">
            <p class="rus-rail__title">{{ item.label }}</p>
            <WebMenuPrincipalMobileItem
              v-for="child in item.children"
              :key="child.url"
              :item="child"
              :depth="0"
              :on-close="closePanel"
            />
            <NuxtLink v-if="!item.children?.length" to="/tienda" class="rus-rail__fallback" @click="closePanel">
              Ver catálogo
            </NuxtLink>
          </div>
        </template>
      </div>
    </nav>
  </aside>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';

interface CatalogRecord {
  nombre: string;
  slug: string;
  childrens?: CatalogRecord[];
  categorias?: CatalogRecord[];
}

interface CatalogLink {
  url: string;
  label: string;
  childrens: CatalogLink[];
}

const route = useRoute();
const navigation = ref<HTMLElement | null>(null);
const openPanel = ref<string | null>(null);
const [{ data: categories }, { data: brands }] = await Promise.all([
  useFetch<CatalogRecord[]>('/api/productos/categorias/anidadas'),
  useFetch<CatalogRecord[]>('/api/menu/marcas'),
]);

function catalogLinks(items: CatalogRecord[], base: string): CatalogLink[] {
  return items.map((item) => {
    const url = base + '/' + item.slug;
    return { url, label: item.nombre, childrens: catalogLinks(item.childrens ?? item.categorias ?? [], url) };
  });
}

const menu = computed(() => [
  { to: '/', label: 'Inicio', icon: 'fa-solid fa-house' },
  { to: '/tienda', label: 'Catálogo', icon: 'fa-solid fa-bag-shopping' },
  { id: 'menu-categorias', label: 'Categorías', icon: 'fa-solid fa-border-all', children: catalogLinks(categories.value ?? [], '/categoria-producto') },
  { id: 'menu-marcas', label: 'Marcas', icon: 'fa-solid fa-tag', children: catalogLinks(brands.value ?? [], '/marca-producto') },
  { to: '/nosotros', label: 'Nosotros', icon: 'fa-regular fa-building' },
  { to: '/ventas-corporativas', label: 'Ventas corporativas', icon: 'fa-solid fa-briefcase' },
  { to: '/preguntas-frecuentes', label: 'Ayuda', icon: 'fa-regular fa-circle-question' },
]);

function closePanel() {
  openPanel.value = null;
}

function closeFromKeyboard() {
  if (!openPanel.value) return;
  navigation.value?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
  closePanel();
}

onClickOutside(navigation, closePanel);
watch(() => route.fullPath, closePanel);
</script>

<style scoped>
.rus-rail {
  position: relative;
  z-index: 10;
  border-right: 1px solid #e3e9f1;
  background: white;
}
.rus-rail__nav { position: sticky; top: 10px; display: grid; gap: 3px; padding: 8px 6px; }
.rus-rail__item { position: relative; }
.rus-rail__control {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: white;
  color: #526784;
  font-size: .98rem;
  box-shadow: none;
  text-decoration: none;
  transition: color 150ms ease, background-color 150ms ease;
}
.rus-rail__control:hover,
.rus-rail__control.is-active,
.rus-rail__control[aria-expanded="true"] { background: #eaf2fb; color: var(--rus-navy); box-shadow: none; }
.rus-rail__panel {
  position: absolute;
  top: 0;
  left: calc(100% + 5px);
  width: min(300px, calc(100vw - 70px));
  max-height: min(425px, 60vh);
  overflow: auto;
  padding: 12px 16px;
  border: 1px solid #dce6f2;
  border-radius: 8px;
  background: white;
  box-shadow: 0 10px 26px #19375e1a;
}
.rus-rail__title { padding: 3px 0 8px; color: var(--rus-navy); font-weight: 700; }
.rus-rail__fallback { color: var(--rus-navy); display: inline-block; padding-block: 6px; }
@media (max-width: 760px) {
  .rus-rail { border-right: 0; border-bottom: 1px solid #e3e9f1; }
  .rus-rail__nav { position: relative; top: auto; display: flex; justify-content: space-evenly; gap: 0; padding: 3px 0; }
  .rus-rail__item { position: static; }
  .rus-rail__control { width: 42px; }
  .rus-rail__panel { top: calc(100% - 1px); left: 0; right: 0; width: auto; border-radius: 0 0 8px 8px; }
}
@media (max-width: 310px) {
  .rus-rail__control { width: min(42px, 14vw); }
}
</style>
