import { Types } from "mongoose";

// Regex escapado + insensible a acentos (camara <-> cámara, panel <-> pañel)
export function normalizarRegex(texto: string): string {
  const escapado = texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return escapado
    .replace(/[aá]/gi, "[aá]")
    .replace(/[eé]/gi, "[eé]")
    .replace(/[ií]/gi, "[ií]")
    .replace(/[oó]/gi, "[oó]")
    .replace(/[uúü]/gi, "[uúü]")
    .replace(/[nñ]/gi, "[nñ]");
}

// ponytail: stock states mirror the badge logic in pages/panel/productos/index.vue
export function condicionesFiltros(filtros: any): any[] {
  const cond: any[] = [];
  if (!filtros) return cond;

  const cant = "$inventario.cantidad_producto";
  const umbral = "$inventario.umbral_pocos_productos";

  // Gestión de inventario (eje independiente)
  if (filtros.gestion === "gestionado") {
    cond.push({ gestionar_inventario: true });
  } else if (filtros.gestion === "no_gestionado") {
    cond.push({ gestionar_inventario: { $ne: true } });
  }

  // Existencia: si gestiona, se calcula por cantidad vs umbral;
  // si no gestiona, según el estado_inventario marcado en el producto.
  if (filtros.existencia === "en_stock") {
    cond.push({
      $or: [
        { gestionar_inventario: true, $expr: { $gt: [cant, umbral] } },
        {
          gestionar_inventario: { $ne: true },
          "inventario.estado_inventario.title": "Hay Existencia",
        },
      ],
    });
  } else if (filtros.existencia === "pocos") {
    cond.push({
      $or: [
        {
          gestionar_inventario: true,
          $expr: { $and: [{ $gt: [cant, 0] }, { $lte: [cant, umbral] }] },
        },
        {
          gestionar_inventario: { $ne: true },
          "inventario.estado_inventario.title": "Se Puede Reservar",
        },
      ],
    });
  } else if (filtros.existencia === "agotado") {
    cond.push({
      $or: [
        { gestionar_inventario: true, $expr: { $lte: [cant, 0] } },
        {
          gestionar_inventario: { $ne: true },
          "inventario.estado_inventario.title": "Agotado",
        },
      ],
    });
  }

  if (filtros.categoriaId) {
    const orCat: any[] = [{ "categorias._id": filtros.categoriaId }];
    try {
      orCat.push({ "categorias._id": new Types.ObjectId(filtros.categoriaId) });
    } catch {}
    cond.push({ $or: orCat });
  }

  if (filtros.visibilidad === "visibles") {
    cond.push({ $or: [{ visible: true }, { visible: { $exists: false } }] });
  } else if (filtros.visibilidad === "ocultos") {
    cond.push({ visible: false });
  }

  if (filtros.ofertas) {
    cond.push({ precio_oferta: { $ne: 0 } });
  }

  // null cubre campo inexistente, null o imagenPrincipal guardada como string vacío
  if (filtros.sinImagen) {
    cond.push({ "imagenPrincipal.url": { $in: [null, ""] } });
  }

  return cond;
}
