import { AnyObject } from "mongoose";
import { producto as productoDB } from "~~/server/dbModels";
import { normalizarRegex, condicionesFiltros } from "~~/server/utils/productosFiltros";

interface IRequestBody {
  busqueda: String;
  atributos: AnyObject;
  filtros: {
    gestion?: "gestionado" | "no_gestionado";
    existencia?: "en_stock" | "pocos" | "agotado";
    categoriaId?: string;
    visibilidad?: "visibles" | "ocultos";
    ofertas?: boolean;
    sinImagen?: boolean;
  };
}

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const panel: any = query.panel ? query.panel : false;

    const { busqueda, atributos, filtros } = await readBody<IRequestBody>(event);

    const filtrosCond = condicionesFiltros(filtros);

    const paginacionDB: any = [];

    paginacionDB.push({ $skip: (pagina - 1) * porPagina });

    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    const andConditions: any = [];

    if (!panel) {
      andConditions.push({
        $or: [{ visible: true }, { visible: { $exists: false } }],
      });
    }

    // Cada palabra debe aparecer en nombre, sku o codigo_interno (en cualquier orden)
    const tokens = String(busqueda || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    tokens.forEach((token) => {
      const rgx = new RegExp(normalizarRegex(token), "i");
      andConditions.push({
        $or: [{ nombre: rgx }, { sku: rgx }, { codigo_interno: rgx }],
      });
    });

    andConditions.push(...filtrosCond);

    // Sin búsqueda ni filtros: match vacío para no romper el $and
    if (andConditions.length === 0) {
      andConditions.push({});
    }

    let match: any = {
      $match: {
        $and: andConditions,
      },
    };

    if (atributos !== undefined && atributos !== null) {
      const atributosKeys = Object.keys(atributos);

      const and: any = [];
      atributosKeys.forEach((atributo: any) => {
        and.push({
          "atributos.slug": atributo,
        });
        and.push({
          "atributos.items.slug": atributos[atributo],
        });
      });

      const andWithAtributos: any = [];

      if (!panel) {
        andWithAtributos.push({
          $or: [{ visible: true }, { visible: { $exists: false } }],
        });
      }

      andWithAtributos.push(...and);
      andWithAtributos.push(...filtrosCond);

      match = {
        $match: {
          $and: andWithAtributos,
        },
      };
    }

    const data: any = await productoDB.aggregate([
      match,
      // precioMinimo es solo para el panel
      ...(panel ? [] : [{ $project: { precioMinimo: 0 } }]),
      {
        $facet: {
          productos: [{ $sort: { createdAt: -1 } }, ...paginacionDB],
          totalCount: [{ $count: "total" }],
        },
      },
      {
        $unwind: "$totalCount",
      },
      {
        $project: {
          _id: 0,
          productos: 1,
          totalProductos: "$totalCount.total",
        },
      },
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: [
                "$totalProductos",
                porPagina ? parseInt(porPagina) : "$totalProductos",
              ],
            },
          },
        },
      },
    ]);

    return {
      ...data[0],
      pagina,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
