import { Cotizaciones as cotizacionesDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const tipoDocumento: any = query.tipoDocumento ? query.tipoDocumento : null;

    const paginacionDB: any = [];
    const matchStage: any = {};

    if (tipoDocumento && tipoDocumento !== "TODOS") {
      matchStage["documentosCondiciones.documento"] = tipoDocumento;
    }

    paginacionDB.push({ $skip: (pagina - 1) * porPagina });

    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    const pipeline: any = [
      {
        $facet: {
          cotizaciones: [
            ...(Object.keys(matchStage).length > 0
              ? [{ $match: matchStage }]
              : []),
            { $sort: { createdAt: -1 } },
            ...paginacionDB,
          ],
          totalCount: [
            ...(Object.keys(matchStage).length > 0
              ? [{ $match: matchStage }]
              : []),
            { $count: "total" },
          ],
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
          cotizaciones: 1,
          totalCotizaciones: { $ifNull: ["$totalCount.total", 0] },
        },
      },
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: [
                "$totalCotizaciones",
                porPagina
                  ? parseInt(porPagina)
                  : { $max: ["$totalCotizaciones", 1] },
              ],
            },
          },
        },
      },
    ];

    const data: any = await cotizacionesDB.aggregate(pipeline);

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
