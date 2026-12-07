// Convierte productos a un CSV (string con BOM para Excel UTF-8), en memoria.
// Mismas columnas que el export por categorías/atributos existente.

const encodeUTF8 = (str: string): string => {
  if (!str) return "";
  const entities: { [key: string]: string } = {
    aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ",
    Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Ntilde: "Ñ",
    ordm: "º", deg: "°", quot: '"', amp: "&", lt: "<", gt: ">", nbsp: " ",
  };
  return str.replace(/&([^;]+);/g, (match, entity) => entities[entity] || match);
};

const COLUMNAS = [
  "_id", "nombre", "slug", "sku", "precio_regular", "precio_oferta",
  "descripcion_larga", "descripcion_corta", "imagenPrincipal_url", "imagenPrincipal_name",
  "galeriaImagenes", "categorias", "etiquetas", "gestionar_inventario", "fabricante",
  "oficial", "estado_inventario", "cantidad_producto", "permitir_reservas",
  "umbral_pocos_productos", "peso", "longitud", "anchura", "altura",
  "ventas_dirigidas", "ventas_cruzadas", "productos_compatibles", "atributos", "codigo_interno",
  "videos_producto", "suministros_producto", "createdAt", "updatedAt",
];

// Relacionados se guardan como { _id, sku, ... } (panel) o string (CSV): exportar SKU, si no _id.
// El GET /api/productos/[slug] resuelve ambos.
export const refsProductos = (lista: any): string =>
  Array.isArray(lista)
    ? lista.map((r: any) => (typeof r === "object" && r !== null ? r.sku || r._id : r)).filter(Boolean).map(String).join("|")
    : "";

function transformar(p: any): Record<string, any> {
  return {
    _id: p._id?.toString() || "",
    nombre: encodeUTF8(p.nombre || ""),
    slug: p.slug || "",
    sku: p.sku || "",
    precio_regular: p.precio_regular || 0,
    precio_oferta: p.precio_oferta || 0,
    descripcion_larga: encodeUTF8(p.descripcion_larga || ""),
    descripcion_corta: encodeUTF8(p.descripcion_corta || ""),
    imagenPrincipal_url: p.imagenPrincipal?.url || "",
    imagenPrincipal_name: encodeUTF8(p.imagenPrincipal?.name || ""),
    galeriaImagenes: p.galeriaImagenes?.map((img: any) => img.url).join("|") || "",
    categorias: p.categorias?.map((c: any) => c.slug).join("|") || "",
    etiquetas: p.etiquetas?.map((t: any) => t.slug).join("|") || "",
    gestionar_inventario: p.gestionar_inventario ? "true" : "false",
    fabricante: encodeUTF8(p.informacion_producto?.fabricante || ""),
    oficial: encodeUTF8(p.informacion_producto?.oficial || ""),
    estado_inventario: encodeUTF8(p.inventario?.estado_inventario?.title || ""),
    cantidad_producto: p.inventario?.cantidad_producto || 0,
    permitir_reservas: encodeUTF8(p.inventario?.permitir_reservas?.title || ""),
    umbral_pocos_productos: p.inventario?.umbral_pocos_productos || 0,
    peso: p.envio?.peso || 0,
    longitud: p.envio?.dimensiones?.longitud || 0,
    anchura: p.envio?.dimensiones?.anchura || 0,
    altura: p.envio?.dimensiones?.altura || 0,
    ventas_dirigidas: refsProductos(p.ventas_dirigidas),
    ventas_cruzadas: refsProductos(p.ventas_cruzadas),
    productos_compatibles: refsProductos(p.productos_compatibles),
    atributos: p.atributos?.map((a: any) => `${a.slug}:${a.items?.map((i: any) => i.slug).join(",")}`).join("|") || "",
    codigo_interno: encodeUTF8(p.codigo_interno || ""),
    videos_producto: Array.isArray(p.videos_producto) ? p.videos_producto.map((i: any) => encodeUTF8(String(i))).join("|") : "",
    suministros_producto: Array.isArray(p.suministros_producto) ? p.suministros_producto.map((i: any) => encodeUTF8(String(i))).join("|") : "",
    createdAt: p.createdAt || "",
    updatedAt: p.updatedAt || "",
  };
}

const campoCsv = (v: any): string => `"${(v == null ? "" : String(v)).replace(/"/g, '""')}"`;

export function productosACsv(products: any[]): string {
  const BOM = "﻿";
  const cabecera = COLUMNAS.map(campoCsv).join(",");
  const filas = products.map((p) => {
    const row = transformar(p);
    return COLUMNAS.map((c) => campoCsv(row[c])).join(",");
  });
  return BOM + [cabecera, ...filas].join("\n");
}
