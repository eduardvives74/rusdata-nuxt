#!/usr/bin/env node
// Comprueba el middleware de auth de /api (server/middleware/auth.ts) contra un servidor vivo.
// Enumera todas las rutas de server/api, las llama SIN cookies y exige:
//   - rutas protegidas -> 401
//   - rutas públicas   -> distinto de 401/403
// Con SESSION_COOKIE, además exige que las rutas protegidas GET NO den 401 con esa cookie.
//
// Uso:
//   node scripts/check-api-auth.mjs                 (BASE_URL=http://localhost:3000 por defecto)
//   BASE_URL=https://staging.x node scripts/check-api-auth.mjs
//   SESSION_COOKIE='xercom-session=Fe26.2*...' node scripts/check-api-auth.mjs
//   SKIP_DESTRUCTIVE=1  -> no envía DELETE ni POST destructivos (reiniciar, import, facturacion/*)
//   DRY_RUN=1           -> solo imprime método, url y lo esperado; no hace peticiones
//   TIMEOUT_MS=10000    -> timeout por petición (un timeout cuenta como "pasó el middleware")
//
// La lista PUBLICAS de abajo es explícita a propósito: es la especificación de lo que DEBE ser
// público. Si alguien amplía una regex de PUBLICAS en el middleware y abre una ruta de más,
// este check falla. Al añadir un endpoint público, añádelo aquí también.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API_DIR = path.join(ROOT, "server", "api");
const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const DRY_RUN = !!process.env.DRY_RUN && process.env.DRY_RUN !== "0";
const SKIP_DESTRUCTIVE = !!process.env.SKIP_DESTRUCTIVE && process.env.SKIP_DESTRUCTIVE !== "0";
const SESSION_COOKIE = process.env.SESSION_COOKIE
  ? process.env.SESSION_COOKIE.startsWith("xercom-session=")
    ? process.env.SESSION_COOKIE
    : `xercom-session=${process.env.SESSION_COOKIE}`
  : null;

const DUMMY_ID = "000000000000000000000000";

// "METODO /ruta/de/archivo" (con [params] tal cual aparecen en server/api) que deben ser públicas.
// Derivada de PUBLICAS en server/middleware/auth.ts.
const PUBLICAS = new Set([
  "POST /api/login",
  "POST /api/logout",
  "POST /api/usuarios/cliente",
  "GET /api/productos",
  "GET /api/productos/[slug]",
  "POST /api/productos/busqueda",
  "POST /api/productos/catetegoria-producto",
  "GET /api/productos/etiqueta-producto",
  "GET /api/productos/categorias",
  "GET /api/productos/categorias/anidadas",
  "GET /api/productos/categorias/conteos", // cae en (categorias|...)/[^/]+
  "GET /api/productos/categorias/[slug]",
  "GET /api/productos/etiquetas/[slug]",
  "GET /api/productos/atributos/[slug]",
  "GET /api/atributo/[slug]",
  "GET /api/menu/marcas",
  "GET /api/pages/by-slug/[slug]",
  "GET /api/valoraciones/producto/[id]",
  "POST /api/valoraciones",
  "POST /api/pedidos",
  "GET /api/pedidos/[id]",
]);

// Rutas cuya visibilidad depende del valor del parámetro: se prueban varias variantes.
const VARIANTES = {
  "GET /api/configuracion/[nombre]": [
    { params: { nombre: "slider-principal" }, publica: true },
    { params: { nombre: "modo-catalogo" }, publica: true },
    { params: { nombre: "tasa-cambio" }, publica: true },
    { params: { nombre: "series-facturacion" }, publica: false },
    { params: { nombre: "test" }, publica: false },
  ],
};

const esDestructiva = (metodo, ruta) =>
  metodo === "DELETE" ||
  (metodo === "POST" && (/\/(reiniciar|import|importar)(\/|$)/.test(ruta) || /^\/api\/facturacion\//.test(ruta)));

// ---------- enumeración de rutas ----------
function listar(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listar(p) : [p];
  });
}

function rutaDeArchivo(file) {
  let rel = path.relative(API_DIR, file).split(path.sep).join("/");
  if (!/\.(ts|js|mjs)$/.test(rel)) return null; // .xls y otros assets
  rel = rel.replace(/\.(ts|js|mjs)$/, "");
  if (rel === "functions") return null; // helper, no ruta
  let metodo = "GET"; // sin sufijo = todos los métodos; se prueba con GET
  const m = rel.match(/\.(get|post|put|patch|delete)$/i);
  if (m) {
    metodo = m[1].toUpperCase();
    rel = rel.slice(0, -m[0].length);
  }
  rel = rel.replace(/(^|\/)index$/, "");
  return { metodo, ruta: "/api" + (rel ? "/" + rel : "") };
}

function dummy(nombre) {
  return /id$/i.test(nombre) ? DUMMY_ID : "test";
}

function concretar(ruta, params = {}) {
  return ruta.replace(/\[(?:\.\.\.)?([^\]]+)\]/g, (_, n) => encodeURIComponent(params[n] ?? dummy(n)));
}

const casos = [];
const rutasVistas = new Set();
for (const file of listar(API_DIR).sort()) {
  const r = rutaDeArchivo(file);
  if (!r) continue;
  const clave = `${r.metodo} ${r.ruta}`;
  rutasVistas.add(clave);
  const variantes = VARIANTES[clave] || [{ params: {}, publica: PUBLICAS.has(clave) }];
  for (const v of variantes) {
    casos.push({
      clave,
      metodo: r.metodo,
      url: concretar(r.ruta, v.params),
      publica: v.publica,
      destructiva: esDestructiva(r.metodo, r.ruta),
      archivo: path.relative(ROOT, file).split(path.sep).join("/"),
    });
  }
}

const huerfanas = [...PUBLICAS, ...Object.keys(VARIANTES)].filter((c) => !rutasVistas.has(c));

// ---------- salida ----------
const pad = (s, n) => String(s).padEnd(n);
const nPub = casos.filter((c) => c.publica).length;
console.log(`check-api-auth: ${casos.length} casos (${nPub} públicos, ${casos.length - nPub} protegidos) contra ${BASE_URL}`);

if (huerfanas.length) {
  console.log("\nAVISO: rutas en la lista PUBLICAS/VARIANTES que ya no existen en server/api:");
  for (const h of huerfanas) console.log("  - " + h);
}

const destructivas = casos.filter((c) => c.destructiva);
console.log("\n" + "!".repeat(72));
console.log(`!! ${destructivas.length} RUTAS DESTRUCTIVAS (DELETE / reiniciar / import / facturacion)`);
console.log("!! Se llaman sin cookie y con ids dummy; si alguna resultara pública podría mutar datos.");
console.log(SKIP_DESTRUCTIVE ? "!! SKIP_DESTRUCTIVE=1 -> se OMITEN." : "!! Usa SKIP_DESTRUCTIVE=1 para omitirlas.");
for (const c of destructivas) console.log(`!!   ${pad(c.metodo, 7)}${c.url}${c.publica ? "   <-- MARCADA PÚBLICA" : ""}`);
const pubMutantes = casos.filter((c) => c.publica && c.metodo !== "GET");
console.log(`!! Públicas no-GET que reciben body {} (deberían fallar por validación):`);
for (const c of pubMutantes) console.log(`!!   ${pad(c.metodo, 7)}${c.url}`);
console.log("!".repeat(72) + "\n");

if (DRY_RUN) {
  for (const c of casos) {
    const skip = SKIP_DESTRUCTIVE && c.destructiva ? "  (skip)" : "";
    console.log(`${pad(c.metodo, 7)}${pad(c.url, 70)}${c.publica ? "PUBLIC   (!=401/403)" : "PROTECTED (401)"}${skip}`);
  }
  process.exit(huerfanas.length ? 1 : 0);
}

// ---------- peticiones ----------
// El 401 del middleware es inmediato (no toca BD). Si una petición tarda más que TIMEOUT_MS es que
// pasó el middleware y está esperando al handler (p. ej. Mongo caído): cuenta como "no 401".
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS) || 10000;
const CONCURRENCIA = 8;

async function pedir(metodo, url, cookie) {
  const headers = { accept: "application/json" };
  if (cookie) headers.cookie = cookie;
  const init = { method: metodo, headers, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) };
  if (metodo === "POST" || metodo === "PUT" || metodo === "PATCH") {
    headers["content-type"] = "application/json";
    init.body = "{}";
  }
  try {
    const res = await fetch(BASE_URL + url, init);
    await res.arrayBuffer().catch(() => {});
    return res.status;
  } catch (e) {
    if (e.name === "TimeoutError" || e.name === "AbortError") return "TIMEOUT";
    return `ERR ${e.cause?.code || e.message}`;
  }
}

async function enParalelo(items, fn) {
  let i = 0;
  const worker = async () => {
    while (i < items.length) await fn(items[i++]);
  };
  await Promise.all(Array.from({ length: CONCURRENCIA }, worker));
}

try {
  await fetch(BASE_URL, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) });
} catch (e) {
  console.error(`No se puede conectar a ${BASE_URL} (${e.cause?.code || e.message}). ¿Está el servidor levantado?`);
  process.exit(2);
}

const fallos = [];
let ejecutados = 0;
const aProbar = casos.filter((c) => !(SKIP_DESTRUCTIVE && c.destructiva));
await enParalelo(aProbar, async (c) => {
  ejecutados++;
  const status = await pedir(c.metodo, c.url, null);
  const ok = c.publica
    ? status === "TIMEOUT" || (typeof status === "number" && status !== 401 && status !== 403)
    : status === 401;
  if (!ok) fallos.push({ ...c, modo: "sin cookie", status, esperado: c.publica ? "!=401/403" : "401" });
});

if (SESSION_COOKIE) {
  await enParalelo(casos.filter((c) => !c.publica && c.metodo === "GET"), async (c) => {
    ejecutados++;
    const status = await pedir(c.metodo, c.url, SESSION_COOKIE);
    if (status !== "TIMEOUT" && (typeof status !== "number" || status === 401)) {
      fallos.push({ ...c, modo: "con cookie", status, esperado: "!=401" });
    }
  });
}
fallos.sort((x, y) => x.url.localeCompare(y.url));

console.log(`${ejecutados} peticiones ejecutadas${SESSION_COOKIE ? " (incluye GET protegidas con SESSION_COOKIE)" : ""}.`);
if (!fallos.length) {
  console.log("OK: todas las rutas se comportan como se espera.");
  process.exit(huerfanas.length ? 1 : 0);
}

console.log(`\n${fallos.length} FALLOS:\n`);
console.log(`${pad("MODO", 12)}${pad("MÉTODO", 8)}${pad("URL", 62)}${pad("ESPERADO", 11)}OBTENIDO`);
console.log("-".repeat(100));
for (const f of fallos) {
  console.log(`${pad(f.modo, 12)}${pad(f.metodo, 8)}${pad(f.url, 62)}${pad(f.esperado, 11)}${f.status}`);
}
process.exit(1);
