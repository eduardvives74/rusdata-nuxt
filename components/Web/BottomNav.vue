<template>
  <!-- Navegación principal de la app. Solo en el build de Capacitor: la web
       mantiene su header y no cambia. -->
  <nav v-if="esApp" class="bottom-nav" aria-label="Navegación principal">
    <NuxtLink
      v-for="item in items"
      :key="item.url"
      :to="item.url"
      class="bn-item"
      :class="{ activo: esActivo(item) }"
      :aria-current="esActivo(item) ? 'page' : undefined"
    >
      <span class="bn-icono">
        <i :class="item.icono" aria-hidden="true"></i>
        <span v-if="item.badge && item.badge > 0" class="bn-badge">
          {{ item.badge > 99 ? "99+" : item.badge }}
        </span>
      </span>
      <span class="bn-label">{{ item.label }}</span>
    </NuxtLink>
  </nav>
</template>

<script lang="ts" setup>
import { productosStore } from "~/store/productos";

const esApp = useRuntimeConfig().public.isApp;
const modoCatalogo = useState("modoCatalogo");
const route = useRoute();
const prodStore = productosStore();

const cantidadCarrito = computed(() => {
  const carrito = prodStore.getCarritoProductos;
  const lista = typeof carrito === "string" ? JSON.parse(carrito) : carrito;
  if (!Array.isArray(lista)) return 0;
  return lista.reduce((total: number, p: any) => total + (p.cantidad ?? 1), 0);
});

// ponytail: 5 items es el máximo de Material para bottom nav. En modo catálogo
// no hay carrito, así que ese slot pasa a Lista de deseos.
const items = computed(() => [
  { url: "/", label: "Inicio", icono: "fas fa-home", exacto: true },
  { url: "/tienda", label: "Tienda", icono: "fas fa-th-large" },
  { url: "/busqueda", label: "Buscar", icono: "fas fa-search" },
  modoCatalogo.value
    ? { url: "/lista-deseos", label: "Deseos", icono: "fas fa-heart" }
    : {
        url: "/carrito",
        label: "Carrito",
        icono: "fas fa-shopping-cart",
        badge: cantidadCarrito.value,
      },
  { url: "/mi-cuenta", label: "Cuenta", icono: "fas fa-user" },
]);

function esActivo(item: any) {
  if (item.exacto) return route.path === "/";
  return route.path === item.url || route.path.startsWith(`${item.url}/`);
}
</script>

<style lang="scss" scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 900;
  display: flex;
  background: #fff;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  // Barra de gestos de Android / home indicator de iOS.
  padding-bottom: env(safe-area-inset-bottom);
}

.bn-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  // 56px es el alto de bottom nav de Material; supera el mínimo táctil de 48dp.
  min-height: 56px;
  padding: 6px 2px;
  color: #6b6b6b;
  text-decoration: none;
  transition: color 0.15s ease;

  &:active {
    background: rgba(0, 0, 0, 0.04);
  }

  &.activo {
    color: $primary;
  }
}

.bn-icono {
  position: relative;
  font-size: 18px;
  line-height: 1;
}

.bn-label {
  font-size: 11px;
  line-height: 1.2;
}

.bn-badge {
  position: absolute;
  top: -6px;
  left: 11px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: $primary;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
}
</style>
