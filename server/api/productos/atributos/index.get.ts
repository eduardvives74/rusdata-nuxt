import { atributoProducto as atributoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const panel: any = query.panel ? query.panel : false;

    const paginacionAtributo: any = [{ $skip: (pagina - 1) * porPagina }];
    if (porPagina) {
      paginacionAtributo.push({ $limit: parseInt(porPagina) });
    }

    const matchStage: any = {};
    if (!panel) {
      matchStage.$or = [{ visible: true }, { visible: { $exists: false } }];
    }

    const pipeline: any[] = [];

    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    pipeline.push({
      $facet: {
        atributos: paginacionAtributo,
        totalCount: [{ $count: "total" }],
      },
    });

    pipeline.push({
      $unwind: "$totalCount",
    });

    pipeline.push({
      $project: {
        _id: 0,
        atributos: 1,
        totalAtributos: "$totalCount.total",
      },
    });

    pipeline.push({
      $addFields: {
        totalPages: {
          $ceil: {
            $divide: [
              "$totalAtributos",
              porPagina ? parseInt(porPagina) : "$totalAtributos",
            ],
          },
        },
      },
    });

    const data: any = await atributoDB.aggregate(pipeline);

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
