/**
 * Poda de `.output/public` para el bundle de la app móvil.
 *
 * Nuxt copia `public/` entero. En el APK eso pesaba 22 MB de assets contra
 * 1.1 MB de app real: FontAwesome solo eran 15.8 MB, casi todo variantes y
 * formatos que el WebView nunca pide.
 *
 * Solo borra en `.output/public`. No toca `public/` ni el build web.
 *
 * Uso: node scripts/podar-assets-app.mjs
 */
import { readdirSync, rmSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const RAIZ = ".output/public";

// Único CSS de FontAwesome que carga la app (nuxt.config.ts -> app.head.link).
const CSS_USADOS = new Set(["all.min.css"]);

// Variantes en uso, verificadas por grep sobre components/ y pages/:
// fas (solid), far (regular), fab (brands). duotone solo lo usa el editor
// Tiptap del panel, que no entra en la app. light/thin/sharp: cero usos.
const FUENTES_USADAS = new Set([
  "fa-solid-900.woff2",
  "fa-regular-400.woff2",
  "fa-brands-400.woff2",
  "fa-v4compatibility.woff2",
]);

// Imágenes de PDFCotizacion.vue, componente sin consumidor y fuera de la app.
const CARPETAS_BORRADAS = ["img/pdf"];

function pesoDe(ruta) {
  if (!existsSync(ruta)) return 0;
  const st = statSync(ruta);
  if (!st.isDirectory()) return st.size;
  return readdirSync(ruta).reduce((t, n) => t + pesoDe(join(ruta, n)), 0);
}

function podarCarpeta(rel, conservar) {
  const dir = join(RAIZ, rel);
  if (!existsSync(dir)) return { borrados: 0, liberado: 0 };
  let borrados = 0;
  let liberado = 0;
  for (const nombre of readdirSync(dir)) {
    if (conservar.has(nombre)) continue;
    const ruta = join(dir, nombre);
    liberado += pesoDe(ruta);
    rmSync(ruta, { recursive: true, force: true });
    borrados++;
  }
  return { borrados, liberado };
}

if (!existsSync(RAIZ)) {
  console.error(`No existe ${RAIZ}. Corré primero: bun run build:app`);
  process.exit(1);
}

const antes = pesoDe(RAIZ);

const css = podarCarpeta("fontawesome/css", CSS_USADOS);
const fuentes = podarCarpeta("fontawesome/webfonts", FUENTES_USADAS);

let otros = 0;
for (const rel of CARPETAS_BORRADAS) {
  const ruta = join(RAIZ, rel);
  if (!existsSync(ruta)) continue;
  otros += pesoDe(ruta);
  rmSync(ruta, { recursive: true, force: true });
}

const despues = pesoDe(RAIZ);
const mb = (b) => (b / 1048576).toFixed(1);

console.log(`fontawesome/css:      -${css.borrados} archivos, ${mb(css.liberado)} MB`);
console.log(`fontawesome/webfonts: -${fuentes.borrados} archivos, ${mb(fuentes.liberado)} MB`);
console.log(`img/pdf:              ${mb(otros)} MB`);
console.log(`\n.output/public: ${mb(antes)} MB -> ${mb(despues)} MB`);
