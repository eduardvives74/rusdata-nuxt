import { producto as productoDB } from "~~/server/dbModels";
import { etiquetaProducto as etiquetaDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const slug = query.slug ? query.slug : '';
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const paginacionDB: any = [];

    paginacionDB.push({ $skip: (pagina - 1) * porPagina });

    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    // OBTENER DATOS DE CATEGORIA
    const etiquetaProducto : any = await etiquetaDB.findOne({ slug });

    // OBTENER PRODUCTOS
    const data: any = await productoDB.aggregate([
      {
        $match: {
          'etiquetas.slug' : slug
        },
      },
      { $project: { precioMinimo: 0 } },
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
          etiquetaProducto: etiquetaProducto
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
