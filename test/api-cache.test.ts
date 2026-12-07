// bun test test/api-cache.test.ts
import { expect, test } from "bun:test";
import { ttlDe } from "../utils/apiCachePolicy";

const MIN = 60_000;
const HORA = 3600_000;

test("catálogo de navegación se cachea largo", () => {
  expect(ttlDe("/api/menu/marcas")).toBe(24 * HORA);
  expect(ttlDe("/api/productos/categorias/anidadas")).toBe(24 * HORA);
  expect(ttlDe("/api/atributo/marca")).toBe(24 * HORA);
  expect(ttlDe("/api/ubigeo")).toBe(24 * HORA);
});

test("productos se cachea corto: acá viven precio y stock", () => {
  expect(ttlDe("/api/productos")).toBe(10 * MIN);
  expect(ttlDe("/api/productos/toner-hp-85a")).toBe(10 * MIN);
  expect(ttlDe("/api/productos/busqueda")).toBe(10 * MIN);
});

test("el prefijo más largo gana, no el orden de la tabla", () => {
  // /api/productos/categorias (24h) tiene que ganarle a /api/productos (10min)
  expect(ttlDe("/api/productos/categorias")).toBeGreaterThan(
    ttlDe("/api/productos")
  );
});

test("nunca se cachea sesión, dinero ni acciones del usuario", () => {
  for (const ruta of [
    "/api/login",
    "/api/pedidos",
    "/api/pedidos/123",
    "/api/cotizaciones",
    "/api/stock/id/5",
    "/api/stock-externo",
    "/api/facturacion/config",
    "/api/usuarios",
    "/api/roles",
    "/api/cliente/1",
    "/api/consulta-documento",
    "/api/upload",
  ]) {
    expect(ttlDe(ruta)).toBe(0);
  }
});

test("endpoint desconocido no se cachea (lista blanca, no negra)", () => {
  expect(ttlDe("/api/algo-nuevo-que-alguien-agregue")).toBe(0);
  expect(ttlDe("/api")).toBe(0);
});
