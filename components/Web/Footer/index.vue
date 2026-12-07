<template>
  <footer class="rus-footer">
    <div class="rus-wrap rus-footer__main">
      <div>
        <NuxtLink to="/" aria-label="Rusdata, inicio">
          <img src="/logo-rusdata.png" width="160" height="52" alt="Rusdata" />
        </NuxtLink>
        <p>Equipos y suministros TI para empresas.</p>
      </div>
      <nav aria-label="Explorar Rusdata">
        <h2>Rusdata</h2>
        <NuxtLink to="/tienda">Catálogo</NuxtLink>
        <NuxtLink to="/nosotros">Nuestra empresa</NuxtLink>
        <NuxtLink to="/ventas-corporativas">Ventas corporativas</NuxtLink>
      </nav>
      <nav aria-label="Ayuda y servicio">
        <h2>Ayuda</h2>
        <NuxtLink to="/pedidos-y-despacho">Pedidos y despacho</NuxtLink>
        <NuxtLink to="/preguntas-frecuentes">Preguntas frecuentes</NuxtLink>
        <NuxtLink to="/garantias">Garantías</NuxtLink>
        <NuxtLink to="/politicas-de-privacidad">Privacidad</NuxtLink>
      </nav>
    </div>
    <div class="rus-wrap rus-footer__end">
      <span>© {{ new Date().getFullYear() }} Rusdata</span>
      <NuxtLink to="/mi-cuenta">Mi cuenta</NuxtLink>
    </div>
  </footer>
</template>

<style scoped>
.rus-footer { border-top: 1px solid var(--rus-line); background: white; }
.rus-footer__main { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 30px; padding-block: 38px; }
.rus-footer__main img { display: block; margin-bottom: 9px; }
.rus-footer__main p, .rus-footer__end { color: var(--rus-muted); font-size: .87rem; }
.rus-footer nav { display: grid; align-content: start; gap: 8px; }
.rus-footer h2 { margin-bottom: 4px; font-size: 1rem; }
.rus-footer a { color: inherit; font-size: .89rem; text-decoration: none; }
.rus-footer a:hover { text-decoration: underline; }
.rus-footer__end { display: flex; justify-content: space-between; gap: 1rem; border-top: 1px solid var(--rus-line); padding-block: 16px; }
@media (max-width: 640px) {
  .rus-footer__main { grid-template-columns: 1fr 1fr; gap: 24px; }
  .rus-footer__main > div { grid-column: 1 / -1; }
}
</style>
