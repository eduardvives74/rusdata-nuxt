import { producto as productoDB } from "~~/server/dbModels";
import { normalizarRegex, condicionesFiltros } from "~~/server/utils/productosFiltros";
import { productosACsv } from "~~/server/utils/productoCsv";

interface IRequestBody {
  busqueda?: string;
  atributos?: Record<string, string>;
  filtros?: any;
  ids?: string[];
}

// Exporta a CSV los productos que coincidan con la búsqueda/filtros del listado
// del panel (mismo match que /productos/busqueda con panel=true). Sin paginar.
export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const panel = query.panel ? query.panel : false;

    const { busqueda, atributos, filtros, ids } = await readBody<IRequestBody>(event);

    // Si hay productos seleccionados se exportan solo esos, ignorando búsqueda/filtros
    if (Array.isArray(ids) && ids.length > 0) {
      const products = await productoDB.find({ _id: { $in: ids } }).sort({ createdAt: -1 }).lean();
      return enviarCsv(event, products as any[]);
    }

    const filtrosCond = condicionesFiltros(filtros);
    const conds: any[] = [];

    if (!panel) {
      conds.push({ $or: [{ visible: true }, { visible: { $exists: false } }] });
    }

    if (atributos && Object.keys(atributos).length > 0) {
      Object.keys(atributos).forEach((a) => {
        conds.push({ "atributos.slug": a });
        conds.push({ "atributos.items.slug": atributos[a] });
      });
    } else {
      const tokens = String(busqueda || "").trim().split(/\s+/).filter(Boolean);
      tokens.forEach((token) => {
        const rgx = new RegExp(normalizarRegex(token), "i");
        conds.push({ $or: [{ nombre: rgx }, { sku: rgx }, { codigo_interno: rgx }] });
      });
    }

    conds.push(...filtrosCond);

    const match = conds.length > 0 ? { $and: conds } : {};

    const products = await productoDB.find(match).sort({ createdAt: -1 }).lean();

    return enviarCsv(event, products as any[]);
  } catch (err) {
    console.error("Error exportando productos filtrados:", err);
    throw createError({ statusCode: 500, message: "Error exportando productos" });
  }
});

function enviarCsv(event: any, products: any[]) {
  setHeaders(event, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="productos-${Date.now()}.csv"`,
  });
  return productosACsv(products);
}
