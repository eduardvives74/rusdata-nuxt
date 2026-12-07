<template>
  <main>
    <WebTitulos titulo="Ventas corporativas" />
    <div class="rus-wrap rus-info">
      <h2>Compras para tu empresa</h2>
      <p>Indícanos los modelos, las cantidades y la ciudad de entrega para que podamos revisar tu solicitud.</p>
      <p v-if="product"><strong>Producto de interés</strong> {{ product }}</p>
      <a v-if="email" :href="emailLink" class="rus-action">Enviar consulta por correo</a>
      <p v-else>El canal de ventas corporativas está pendiente de configuración.</p>
      <NuxtLink to="/tienda" class="rus-text-link">Volver al catálogo</NuxtLink>
    </div>
  </main>
</template>

<script lang="ts" setup>
const { salesEmail: email } = useRuntimeConfig().public;
const route = useRoute();
const product = computed(() => typeof route.query.producto === 'string' ? route.query.producto : '');
const emailLink = computed(() => {
  const subject = product.value ? 'Consulta corporativa: ' + product.value : 'Consulta corporativa Rusdata';
  return 'mailto:' + email + '?subject=' + encodeURIComponent(subject);
});
</script>
