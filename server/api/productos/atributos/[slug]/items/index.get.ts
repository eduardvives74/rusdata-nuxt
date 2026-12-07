import { itemAtributoProducto as itemAtributoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const atributoID: any = query.atributoID ? query.atributoID : false;
    const panel: any = query.panel ? query.panel : false;

    const paginacionItemAtributo: any = [{ $skip: (pagina - 1) * porPagina }];
    if (porPagina) {
      paginacionItemAtributo.push({ $limit: parseInt(porPagina) });
    }

    const matchStage: any = {};
    
    if (atributoID) {
      matchStage.atributoID = atributoID;
    }

    if (!panel) {
      matchStage.$or = [{ visible: true }, { visible: { $exists: false } }];
    }

    const pipeline: any[] = [];

    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    pipeline.push({
      $facet: {
        itemAtributos: paginacionItemAtributo,
        totalCount: [{ $count: "total" }],
      },
    });

    pipeline.push({
      $unwind: "$totalCount",
    });

    pipeline.push({
      $project: {
        _id: 0,
        itemAtributos: 1,
        totalItemAtributos: "$totalCount.total",
      },
    });

    pipeline.push({
      $addFields: {
        totalPages: {
          $ceil: {
            $divide: [
              "$totalItemAtributos",
              porPagina ? parseInt(porPagina) : "$totalItemAtributos",
            ],
          },
        },
      },
    });

    const data: any = await itemAtributoDB.aggregate(pipeline);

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