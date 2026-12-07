<template>
  <div v-if="menuAbierto" class="nav-backdrop hide-pc" @click="menuAbierto = false"></div>
  <nav id="navPanel" :class="{ abierto: menuAbierto }">
    <NuxtImg
      format="webp"
      src="/logo-rusdata.png" 
      :placeholder="[50, 25, 75, 5]"
      sizes="100vw sm:50vw md:200px"
      fit="cover"
      loading="lazy"
      provider="localProvider"
      class="img-fluid"
    />
    <ul class="nav-menu">
      <template v-for="grupo in menuVisible" :key="grupo.titulo">
        <li class="menu-tite">
          {{ grupo.titulo }}
        </li>
        <li v-for="item in grupo.items" :key="item.to" class="menu-item">
          <NuxtLink :to="item.to" :class="rutaActiva(item.to) ? 'active' : ''">
            <i :class="item.icon"></i>
            <span>{{ item.label }}</span>
          </NuxtLink>
        </li>
      </template>
    </ul>
  </nav>
</template>

<script lang="ts" setup>
import { userAuthStore } from '~/store/auth'
import { menuPanel, puedeVer } from '~/utils/menuPanel'

const route = useRoute()
// Estado compartido con PanelTopBar (el botón hamburguesa vive allí).
const menuAbierto = useState('panelMenuAbierto', () => false)
watch(() => route.fullPath, () => { menuAbierto.value = false })

const authStore = userAuthStore()
const authUserData = computed(() => authStore.getAuthData)

// Filtra items por permisos del usuario y oculta grupos que quedan vacíos.
const menuVisible = computed(() =>
  menuPanel
    .map(g => ({ titulo: g.titulo, items: g.items.filter(i => puedeVer(authUserData.value, i.permiso)) }))
    .filter(g => g.items.length > 0)
)

const rutaActiva = (to: string) => {
  const path = route.path.toLowerCase()
  const t = to.toLowerCase().replace(/\/$/, '')
  return path === t || path === t + '/'
}
</script>

<style lang="scss" scoped>
#navPanel {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
  position: fixed;
  left: 0;
  top: 0;
  max-width: calc(200px + 2rem);
  height: 100vh;
  padding: 2rem 0;
  background-color: white;
  box-shadow: 5px 0 20px rgba($color: $primary, $alpha: 0.20);
  z-index: 1001;
  transition: transform 0.3s;
}

// Desde tablet: off-canvas, se abre con el botón hamburguesa del TopBar.
@media screen and (max-width: 991px) {
  #navPanel {
    transform: translateX(-100%);
    &.abierto { transform: translateX(0); }
  }
}

.nav-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: rgba(0, 0, 0, 0.5);
}

.nav-menu {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  list-style: none;
  margin-top: 2rem;
  padding: 0;
  overflow-y: scroll;
  .menu-tite {
    padding: 0.25rem 0.75rem;
    margin-bottom: 0.5rem;
    border-bottom: 4px solid $primary;
    font-size: 18px;
    font-weight: 900;
  }
  .menu-item {
    a {
      width: 100%;
      padding: 0.75rem 1rem;
      border-left: 4px solid $primary;
      display: flex;
      align-items: center;
      gap: 1rem;
      text-decoration: none;
      color: inherit;
      background-color: rgba($color: $primary, $alpha: 0.3);
      transition: all 0.4s;
      &:hover, &.active {
        border-left-color: rgba($color: $primary, $alpha: 0.3);
        color: white;
        box-shadow: inset 0 -3.25em 0 0 $primary;
      }
    }
  }
}
</style>