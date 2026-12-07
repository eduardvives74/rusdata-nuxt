// Control de acceso de /api. Deny by default: lo que no está en PUBLICAS exige
// sesión con permiso de panel. Un endpoint nuevo nace protegido.

type Regla = [metodo: string | null, ruta: RegExp, permisos?: string[]];

const CONFIG_PUBLICAS = "slider-principal|modo-catalogo|tasa-cambio";

const PUBLICAS: [string | null, RegExp][] = [
  ["POST", /^\/api\/login$/],
  ["POST", /^\/api\/logout$/],
  ["POST", /^\/api\/usuarios\/cliente$/],
  ["GET", /^\/api\/productos$/],
  ["POST", /^\/api\/productos\/busqueda$/],
  ["POST", /^\/api\/productos\/catetegoria-producto$/],
  ["GET", /^\/api\/productos\/etiqueta-producto$/],
  ["GET", /^\/api\/productos\/categorias(\/anidadas)?$/],
  ["GET", /^\/api\/productos\/(categorias|etiquetas|atributos)\/[^/]+$/],
  ["GET", /^\/api\/productos\/(?!id$|export$|orden-en-categoria$|etiquetas$|atributos$)[^/]+$/], // /productos/[slug]
  ["GET", /^\/api\/atributo\/[^/]+$/],
  ["GET", /^\/api\/menu\/marcas$/],
  ["GET", /^\/api\/pages\/by-slug\/[^/]+$/],
  ["GET", new RegExp(`^/api/configuracion/(${CONFIG_PUBLICAS})$`)],
  ["GET", /^\/api\/valoraciones\/producto\/[^/]+$/],
  ["POST", /^\/api\/valoraciones$/],
  ["POST", /^\/api\/pedidos$/],
  ["GET", /^\/api\/pedidos\/(?!usuario$)[^/]+$/], // confirmación de pedido por nPedido
];

// Primera regla que coincide gana. Sin permisos = cualquier usuario del panel.
// 'grupo.' = cualquier permiso de ese grupo.
const REGLAS: Regla[] = [
  [null, /^\/api\/pedidos\/usuario$/, []], // [] = cliente logueado, sin permiso de panel
  [null, /^\/api\/(usuarios|roles)(\/|$)/, ["usuarios."]],
  [null, /^\/api\/actividad(\/|$)/, ["actividad"]],
  [null, /^\/api\/(graficas|metricas)(\/|$)/, ["dashboard"]],
  [null, /^\/api\/pedidos(\/|$)/, ["pedidos"]],
  [null, /^\/api\/facturacion\/config(\/|$)/, ["config.general"]],
  [null, /^\/api\/(cotizaciones|facturacion)(\/|$)/, ["cotizacion."]],
  [null, /^\/api\/(cliente|transportista-privado|receptor-rotulo)(\/|$)/, ["cotizacion.", "stock."]],
  [null, /^\/api\/rotulo-guia(\/|$)/, ["config.rotulo", "cotizacion."]],
  [null, /^\/api\/stock\/reiniciar$/, ["config.general"]],
  [null, /^\/api\/stock(\/|$)/, ["stock."]],
  [null, /^\/api\/tiendas-externas(\/|$)/, ["config.general"]],
  [null, /^\/api\/productos\/(export|import|importar)(\/|$)/, ["productos.", "config.general"]],
  ["GET", /^\/api\/productos(\/|$)/], // lecturas de catálogo: cotización y stock las usan
  [null, /^\/api\/productos(\/|$)/, ["productos."]],
  [null, /^\/api\/valoraciones(\/|$)/, ["productos.valoraciones"]],
  [null, /^\/api\/pages(\/|$)/, ["config.paginas"]],
  ["GET", /^\/api\/configuracion(\/|$)/], // series-facturacion etc. lo lee cotización
  [null, /^\/api\/configuracion(\/|$)/, ["config."]],
  // resto (upload, ubigeo, consulta-documento, stock-externo, stock-multitienda...): usuario del panel
];

const coincide = (metodo: string | null, re: RegExp, m: string, path: string) =>
  (!metodo || metodo === m) && re.test(path);

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname.replace(/\/+$/, "") || "/";
  if (!path.startsWith("/api/")) return;

  const m = event.method;
  if (PUBLICAS.some(([mt, re]) => coincide(mt, re, m, path))) return;

  const regla = REGLAS.find(([mt, re]) => coincide(mt, re, m, path));
  const permisos = regla?.[2];

  if (permisos && permisos.length === 0) {
    await requireUser(event);
    return;
  }
  await requirePermiso(event, permisos);
});
