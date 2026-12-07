<template>
  <article class="producto">
    <NuxtLink :to="url" class="imagen-producto" :aria-label="producto.nombre">
      <NuxtImg
        provider="localProvider"
        :src="producto.imagenPrincipal?.url || '/img/placeholder.webp'"
        alt="" width="300" height="300" loading="lazy" class="imagen-principal"
      />
      <NuxtImg
        v-if="producto.galeriaImagenes?.[0]?.url"
        provider="localProvider" :src="producto.galeriaImagenes[0].url"
        alt="" width="300" height="300" loading="lazy" class="imagen-secundaria"
      />
    </NuxtLink>

    <div class="producto__atajos">
      <button
        type="button" class="producto__icono"
        :aria-label="agregadoComparar ? 'Abrir comparación' : 'Comparar producto'"
        @click="agregadoComparar ? navigateTo('/comparar') : agregarComparar()"
      >
        <i :class="agregadoComparar ? 'fa-solid fa-check' : 'fa-solid fa-code-compare'" aria-hidden="true"></i>
      </button>
      <button
        type="button" class="producto__icono"
        :aria-label="agregadoDeseo ? 'Abrir lista de deseos' : 'Guardar en lista de deseos'"
        @click="agregadoDeseo ? navigateTo('/lista-deseos') : agregarDeseo()"
      >
        <i :class="agregadoDeseo ? 'fa-solid fa-heart' : 'fa-regular fa-heart'" aria-hidden="true"></i>
      </button>
    </div>

    <div class="producto__body">
      <p v-if="producto.sku" class="producto__sku">{{ producto.sku }}</p>
      <NuxtLink :to="url" class="producto__titulo"><h2>{{ producto.nombre }}</h2></NuxtLink>
      <div class="producto__pie">
        <div v-if="!modoCatalogo" class="producto__precio">
          <del v-if="producto.precio_oferta">{{ $USD(producto.precio_regular) }}</del>
          <span>{{ $USD(producto.precio_oferta || producto.precio_regular) }}</span>
        </div>
        <button v-if="!modoCatalogo" type="button" class="producto__add" aria-label="Agregar al carrito" @click="agregarProducto">
          <i class="fa-solid fa-cart-plus" aria-hidden="true"></i>
        </button>
        <NuxtLink v-else :to="{ path: '/ventas-corporativas', query: { producto: producto.nombre } }" class="rus-text-link">
          Cotizar
        </NuxtLink>
      </div>
    </div>
  </article>
</template>

<script lang="ts" setup>
import { productosStore } from '~/store/productos';

const props = defineProps<{ producto: any }>();
const { setCarritoProductos, setListaDeseos, setCarritoComparar } = productosStore();
const modoCatalogo = useState<boolean>('modoCatalogo');
const { $event } = useNuxtApp();
const agregadoDeseo = ref(false);
const agregadoComparar = ref(false);
const url = computed(() => '/producto/' + props.producto.slug);

function agregarProducto() {
  setCarritoProductos(props.producto);
  $event('mostrarCarrito');
}

function agregarDeseo() {
  setListaDeseos(props.producto);
  agregadoDeseo.value = true;
}

function agregarComparar() {
  setCarritoComparar(props.producto);
  agregadoComparar.value = true;
}
</script>

<style scoped>
.producto {
  position: relative;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--rus-line);
  border-radius: 9px;
  background: white;
  transition: border-color 180ms ease;
}
.producto:hover, .producto:focus-within { border-color: #969ca4; }
.imagen-producto {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  aspect-ratio: 1.3;
  background: #f1f2f4;
}
.imagen-producto:focus-visible { outline-offset: -4px; }
.imagen-producto img {
  display: block;
  width: 77%;
  height: 82%;
  max-height: 190px;
  object-fit: contain;
  mix-blend-mode: multiply;
  transition: opacity 220ms ease, transform 220ms ease;
}
.imagen-producto .imagen-secundaria { position: absolute; opacity: 0; }
@media (hover: hover) {
  .imagen-producto:hover img { transform: scale(1.03); }
  .imagen-producto:hover:has(.imagen-secundaria) .imagen-principal { opacity: 0; }
  .imagen-producto:hover .imagen-secundaria { opacity: 1; }
}
.producto__atajos { position: absolute; top: 9px; right: 9px; display: flex; gap: 4px; }
.producto__icono, .producto__add {
  display: grid;
  min-width: 36px;
  min-height: 36px;
  padding: 0;
  place-items: center;
  border: 1px solid var(--rus-line);
  border-radius: 6px;
  background: white;
  color: var(--rus-ink);
  box-shadow: none;
  cursor: pointer;
}
.producto__icono:hover { background: #e6e8eb; color: var(--rus-ink); box-shadow: none; }
.producto__add { min-width: 44px; min-height: 40px; background: var(--rus-graphite); color: white; }
.producto__add:hover { background: #40454f; color: white; box-shadow: none; }
.producto__body { flex: 1; display: flex; flex-direction: column; gap: 6px; padding: 14px; }
.producto__sku { color: var(--rus-muted); font-size: .73rem; font-weight: 600; }
.producto__titulo { color: var(--rus-ink); text-decoration: none; }
.producto__titulo:hover { text-decoration: underline; }
.producto__titulo h2 { font-size: clamp(.91rem, 1.4vw, 1.08rem); font-weight: 650; line-height: 1.25; }
.producto__pie { display: flex; justify-content: space-between; align-items: center; gap: 5px; margin-top: auto; padding-top: 5px; }
.producto__precio { display: flex; flex-wrap: wrap; column-gap: 7px; align-items: baseline; color: var(--rus-ink); font-size: 1rem; font-weight: 650; }
.producto__precio del { color: var(--rus-muted); font-size: .78rem; font-weight: 400; }
@media (max-width: 640px) {
  .producto__body { padding: 10px; }
  .producto__atajos { top: 5px; right: 5px; }
  .producto__icono { min-width: 32px; min-height: 32px; }
  .producto__add { min-width: 38px; min-height: 38px; }
}
</style>
