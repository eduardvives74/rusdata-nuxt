<template>
 <!-- Mobile Menu Button - Solo en el nivel superior -->
 <button 
    class="mobile-menu-button" aria-label="Menú principal" :aria-expanded="isMobileMenuOpen" 
    :class="{ 'active' : isMobileMenuOpen }"
    @click="toggleMobileMenu"
    v-if="isMobile && depth === 0"
  >
    <i v-if="!isMobileMenuOpen" class="fas fa-bars" aria-hidden="true"></i>
    <i v-else class="fas fa-times" aria-hidden="true"></i>
    <span v-if="!isMobileMenuOpen">Menú</span>
  </button>

  <!-- Container principal del menú móvil - solo para el nivel raíz -->
  <div 
    v-if="isMobile && depth === 0" 
    :class="['mobile-menu', { 'active': isMobileMenuOpen }]"
  >
    <div class="mobile-menu-content">
      <WebMenuPrincipalMobileItem
        v-for="(item, index) in items" 
        :key="index"
        :item="item"
        :depth="depth"
        :onClose="closeAllMenus"
      />
    </div>
  </div>
  
  <!-- Desktop Menu (original code) -->
  <template v-else>
    <div v-for="(item, index) in items" :key="index" class="menu-item" :class="`depth-${depth} ${item.class}`">
    <NuxtLink :to="item.url" class="link" @mouseenter="showSubmenu($event, item)" ref="menuLinks">
      <div class="label">
        <i v-if="item.icono" class="fas" :class="`${item.icono}`"></i>
        <NuxtImg v-if="item.miniatura" provider="localProvider" format="webp" :src="item.miniatura"
          :placeholder="[50, 25, 75, 5]" height="24" fit="cover" loading="lazy" class="img-fluid" />
        <span>{{ item.label }}</span>
      </div>
      <i v-if="item.childrens?.length" class="fa fa-chevron-right arrow" aria-hidden="true"></i>
    </NuxtLink>
  </div>

  <div v-for="(item, index) in items" :key="`submenu-${index}`">
    <div v-if="item.childrens?.length" :class="['submenu', { 'active': activeSubmenu === item.label }]"
      :style="getSubmenuStyle(item)" @mouseenter="keepSubmenuVisible(item)" @mouseleave="hideSubmenu">
      <div class="submenu-content">
        <div class="submenu-scroll">
          <WebMenuPrincipalItem :items="item.childrens" :depth="depth + 1" :parentItem="item"
            v-model:topMenu="topMenu" />
        </div>
      </div>
    </div>
  </div>
  </template>

  
</template>

<script lang="ts" setup>
import { toRefs, ref } from 'vue'

interface Props {
  items: Array<any>
  depth?: number
  parentItem?: any
  topMenu?: number
  isMobileMenuOpen?: boolean
}

// Definir los emits
const emit = defineEmits<{
  'update:topMenu': [value: number]
}>()

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  parentItem: null,
  topMenu: 0,
  isMobileMenuOpen: false
})

const { items, depth, parentItem, topMenu } = toRefs(props)
const activeSubmenu = ref<string | null>(null)
const menuPositions = ref(new Map())

const menuLinks = ref([])

const isMobileMenuOpen = ref(false)

// Detect mobile viewport
const isMobile = ref(false)

const closeAllMenus = () => {
  isMobileMenuOpen.value = false
}

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  isMobile.value = window.matchMedia("(max-width: 766px)").matches
  if (!isMobile.value) {
    closeAllMenus()
  }
}

const showSubmenu = (event: MouseEvent, item: any) => {
  if (item.childrens?.length) {





    const element = event.currentTarget as HTMLElement
    const rect = element.getBoundingClientRect()
    menuPositions.value.set(item.label, {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height
    })
    activeSubmenu.value = item.label
  } else {
    activeSubmenu.value = null
  }
}

const keepSubmenuVisible = (item: any) => {
  activeSubmenu.value = item.label
}

const hideSubmenu = () => {
  activeSubmenu.value = null
}

const getSubmenuStyle = (item: any) => {
  const pos = menuPositions.value.get(item.label)
  if (!pos) return {}

  // Primer nivel (menú principal)
  if (depth.value === 0) {
    const newTopMenu = pos.top + pos.height
    emit('update:topMenu', newTopMenu)
    return {
      top: `${pos.top + pos.height}px`,
      left: `${pos.left}px`,
      minWidth: `${pos.width}px`
    }
  }
  // Para submenus de cualquier nivel después del primer nivel
  return {
    top: `${topMenu.value}px`,
    left: `${pos.left + pos.width}px`
  }
}
</script>

<style lang="scss" scoped>
.menu-item {
  position: relative;

  &:not(:has(> a)) {
    padding: 0.75rem 1rem;
  }

  .link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
    padding: 12px 20px;
    white-space: nowrap;
    font-size: 14px;
    font-family: $titulos;
    font-weight: 700;
    color: $white;
    text-transform: none;
    text-decoration: none;

    &:hover {
      background-color: $white;
      color: $primary;
    }

    .arrow {
      margin-left: 8px;
    }

    .label {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
  }


}

.submenu {
  position: fixed;
  background: white;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  display: none;
  z-index: 1000;
  height: 500px;
  overflow-y: auto;

  &.active {
    display: block;
  }

  .menu-item {
    .link {
      color: $primary;

      &:hover {
        background-color: $primary;
        color: $white;
      }
    }
  }

  .submenu-content {
    width: max-content; // Ancho fijo para cada panel
    background: white;
    height: 100%;

    .submenu-scroll {
      max-height: 500px;
      height: 100%;
      overflow-y: auto;

      &::-webkit-scrollbar {
        width: 8px;
      }

      &::-webkit-scrollbar-track {
        background: #f1f1f1;
      }

      &::-webkit-scrollbar-thumb {
        background: #888;
        border-radius: 4px;
      }
    }
  }
}

.mobile-menu {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: white;
  z-index: 1000;
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  overflow-y: auto;

  &.active {
    transform: translateX(0);
  }
}

.mobile-menu-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-width: 44px;
  height: 40px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;

  color: #fff;

  i { font-size: 19px; }

  &.active {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 1001;
    color: var(--rus-ink);
  }
}

.mobile-menu-content {
  padding: 60px 20px 20px;
}
@media (max-width: 766px) {
  .menu-item.depth-0 { display: none; }
}
</style>