<template>
  <main id="contenido" class="rus-home">
    <section class="rus-hero">
      <div class="rus-wrap rus-hero__inner">
        <div class="rus-hero__copy">
          <p class="rus-hero__label">Proveedor global de productos TI</p>
          <h1>Tecnología para<br class="rus-break" /> hacer más.</h1>
          <p>Equipos, suministros y soluciones TI para que tu empresa siga avanzando.</p>
          <div class="rus-hero__actions">
            <NuxtLink to="/tienda" class="rus-action rus-action--blue">
              Explorar catálogo <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </NuxtLink>
            <NuxtLink to="/ventas-corporativas" class="rus-action rus-action--pale">Ventas corporativas</NuxtLink>
          </div>
        </div>
        <div class="rus-hero__visual" aria-hidden="true">
          <span class="rus-hero__ring"></span>
          <img src="/img/rusdata/hero-impresora.png" alt="" fetchpriority="high" />
        </div>
      </div>
    </section>

    <section class="rus-wrap rus-services" aria-label="Accesos directos">
      <NuxtLink
        v-for="service in services"
        :key="service.to"
        :to="service.to"
        class="rus-service"
        :class="{ 'rus-service--contact': service.highlight }"
      >
        <h2 class="rus-service__title">{{ service.title }}</h2>
        <p>{{ service.description }}</p>
        <span class="rus-service__action">{{ service.action }}</span>
      </NuxtLink>
    </section>

    <section class="rus-wrap rus-featured" aria-labelledby="productos-destacados">
      <div class="rus-section-heading">
        <div>
          <h2 id="productos-destacados">Productos destacados</h2>
          <p v-if="demo">Selección de muestra con precios referenciales.</p>
        </div>
        <NuxtLink to="/tienda" class="rus-text-link">Ver todo el catálogo <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></NuxtLink>
      </div>
      <div v-if="data?.productos?.length" class="rus-product-grid">
        <WebTarjetaProducto v-for="producto in data.productos" :key="producto._id" :producto="producto" />
      </div>
      <p v-else>El catálogo se está actualizando. Puedes volver a consultarlo en la tienda.</p>
    </section>
  </main>
</template>

<script lang="ts" setup>
const demo = useRuntimeConfig().public.demo;
const { data } = await useFetch<{ productos: { _id: string }[] }>('/api/productos', {
  query: { pagina: 1, porPagina: 4 },
});

const services = [
  { to: '/tienda', title: 'Catálogo', description: 'Explora equipos y suministros, consulta precios y encuentra productos por marca o categoría.', action: 'Acceder' },
  { to: '/nosotros', title: 'Nuestra empresa', description: 'Conoce a Rusdata y las soluciones tecnológicas que ofrecemos a las empresas.', action: 'Acceder' },
  { to: '/preguntas-frecuentes', title: 'Servicio', description: 'Resuelve tus dudas sobre productos, cotizaciones y pedidos.', action: 'Acceder' },
  { to: '/ventas-corporativas', title: 'Contáctanos', description: 'Cuéntanos qué necesita tu empresa para que podamos ayudarte con tu compra o cotización.', action: 'Contactar a ventas', highlight: true },
  { to: '/mi-cuenta', title: 'Clientes', description: 'Entra a tu cuenta para consultar tus pedidos y ver tus listas de productos.', action: 'Ir a mi cuenta' },
];

useSeoMeta({
  title: 'Rusdata | Proveedor global de productos TI',
  description: 'Explora equipos, suministros de impresión y soluciones TI para tu empresa.',
});
</script>
