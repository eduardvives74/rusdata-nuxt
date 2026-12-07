import { ingresoStock } from "~~/server/dbModels";

interface IRequestBody {
  busqueda: string;
}

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : 10;

    const { busqueda } = await readBody<IRequestBody>(event);

    const paginacionDB: any = [];

    paginacionDB.push({ $skip: (pagina - 1) * porPagina });

    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    const matchStage: any = {
      $or: [
        { "proveedor.nombre": { $regex: new RegExp(`${busqueda}`, "i") } },
        { "proveedor.ruc": { $regex: new RegExp(`${busqueda}`, "i") } },
        { numero_comprobante: { $regex: new RegExp(`${busqueda}`, "i") } },
        { "items.nombre": { $regex: new RegExp(`${busqueda}`, "i") } },
        { "items.sku": { $regex: new RegExp(`${busqueda}`, "i") } },
        { "items.sku_compatibilidad": { $regex: new RegExp(`${busqueda}`, "i") } },
        { "items.codigo_interno": { $regex: new RegExp(`${busqueda}`, "i") } },
      ],
    };

    const data: any = await ingresoStock.aggregate([
      { $match: matchStage },
      {
        $facet: {
          ingresos: [{ $sort: { createdAt: -1 } }, ...paginacionDB],
          totalCount: [{ $count: "total" }],
        },
      },
      {
        $unwind: {
          path: "$totalCount",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          ingresos: 1,
          totalIngresos: { $ifNull: ["$totalCount.total", 0] },
        },
      },
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: [
                "$totalIngresos",
                porPagina ? parseInt(porPagina) : { $max: ["$totalIngresos", 1] },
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
