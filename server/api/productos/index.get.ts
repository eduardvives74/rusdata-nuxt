import { producto as productoDB, categoriaOrden as categoriaOrdenDB } from "~~/server/dbModels";
import { Types } from "mongoose";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const ofertas: any = query.ofertas ? query.ofertas : false;
    const panel: any = query.panel ? query.panel : false;
    const categoriaSlug: any = query.categoriaSlug || null;
    const categoriaId: any = query.categoriaId || null;
    const sinCategoria: any = query.sinCategoria || false;

    // Panel: productos sin categoría
    if (panel && sinCategoria) {
      const limit = porPagina ? parseInt(porPagina) : 50;
      const page = parseInt(pagina) || 1;

      const todosLean: any[] = await productoDB
        .find({ $or: [{ categorias: { $exists: false } }, { categorias: { $size: 0 } }] })
        .select("_id")
        .sort({ createdAt: -1 })
        .lean();

      const total = todosLean.length;
      const todosIds: string[] = todosLean.map((p: any) => p._id.toString());
      const start = (page - 1) * limit;
      const idsPagina = todosIds.slice(start, start + limit);

      if (idsPagina.length === 0) {
        return { productos: [], totalProductos: total, totalPages: Math.ceil(total / limit) || 1, pagina: page, ordenCompleto: todosIds };
      }

      const productos: any[] = await productoDB.find({ _id: { $in: idsPagina } }).lean();
      const productosOrdenados = idsPagina
        .map((id) => productos.find((p: any) => p._id.toString() === id))
        .filter(Boolean);

      return { productos: productosOrdenados, totalProductos: total, totalPages: Math.ceil(total / limit) || 1, pagina: page, ordenCompleto: todosIds };
    }

    // Panel: productos por categoría con orden personalizado
    if (panel && (categoriaSlug || categoriaId)) {
      const limit = porPagina ? parseInt(porPagina) : 50;
      const page = parseInt(pagina) || 1;

      const catOr: any[] = [];
      if (categoriaSlug) catOr.push({ "categorias.slug": categoriaSlug });
      if (categoriaId) {
        catOr.push({ "categorias._id": categoriaId });
        try { catOr.push({ "categorias._id": new Types.ObjectId(categoriaId) }); } catch {}
      }

      // Obtener todos los IDs (ligero, solo _id) para construir el orden global
      const todosLean: any[] = await productoDB
        .find({ $or: catOr })
        .select("_id")
        .sort({ createdAt: -1 })
        .lean();

      const total = todosLean.length;
      const todosIds: string[] = todosLean.map((p: any) => p._id.toString());

      // Aplicar orden personalizado si existe
      let idsOrdenados: string[];
      if (categoriaId) {
        const ordenDoc: any = await categoriaOrdenDB.findOne({ categoriaId }).lean();
        const ordenGuardado: string[] = ordenDoc?.orden || [];
        const idsEnOrden = ordenGuardado.filter((id: string) => todosIds.includes(id));
        const idsSinOrden = todosIds.filter((id: string) => !ordenGuardado.includes(id));
        idsOrdenados = [...idsEnOrden, ...idsSinOrden];
      } else {
        idsOrdenados = todosIds;
      }

      // Paginar
      const start = (page - 1) * limit;
      const idsPagina = idsOrdenados.slice(start, start + limit);

      if (idsPagina.length === 0) {
        return { productos: [], totalProductos: total, totalPages: Math.ceil(total / limit) || 1, pagina: page, ordenCompleto: idsOrdenados };
      }

      // Traer solo los productos de esta página
      const productos: any[] = await productoDB.find({ _id: { $in: idsPagina } }).lean();

      // Reordenar según el orden de la página
      const productosOrdenados = idsPagina
        .map((id: string) => productos.find((p: any) => p._id.toString() === id))
        .filter(Boolean);

      return {
        productos: productosOrdenados,
        totalProductos: total,
        totalPages: Math.ceil(total / limit) || 1,
        pagina: page,
        ordenCompleto: idsOrdenados,
      };
    }

    const queryDB: any = [];

    const paginacionDB: any = [{ $skip: (pagina - 1) * porPagina }];
    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    let match: any = {};

    if (!panel) {
      match = {
        $or: [{ visible: true }, { visible: { $exists: false } }],
      };
    }

    if (ofertas) {
      match = {
        ...match,
        precio_oferta: { $ne: 0 },
      };
    }

    if (Object.keys(match).length > 0) {
      queryDB.push({ $match: match });
    }

    // precioMinimo es solo para el panel
    if (!panel) {
      queryDB.push({ $project: { precioMinimo: 0 } });
    }

    queryDB.push({
      $facet: {
        productos: [{ $sort: { createdAt: -1 } }, ...paginacionDB],
        totalCount: [{ $count: "total" }],
      },
    });

    queryDB.push({
      $unwind: "$totalCount",
    });

    queryDB.push({
      $project: {
        _id: 0,
        productos: 1,
        totalProductos: "$totalCount.total",
      },
    });

    queryDB.push({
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
    });

    const data: any = await productoDB.aggregate(queryDB);

    if (!data || data.length === 0) {
      return { productos: [], totalProductos: 0, totalPages: 1, pagina };
    }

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
      error: err,
    };
  }
});
