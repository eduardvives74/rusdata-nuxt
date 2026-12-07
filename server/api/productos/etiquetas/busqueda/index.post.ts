import { etiquetaProducto as etiquetaDB } from "~~/server/dbModels";
interface IRequestBody {
  busqueda: String;
}
export default defineEventHandler(async (event) => {
  try {

    const query = getQuery(event)
    const pagina : any = query.pagina ? query.pagina : 1;
    const porPagina : any = query.porPagina ? query.porPagina : false;
    const { busqueda } = await readBody<IRequestBody>(event);

    const paginacionEtiqueta : any = [
      { $skip: (pagina - 1) * porPagina }
    ]
    if (porPagina) {
      paginacionEtiqueta.push({ $limit: parseInt(porPagina) })
    }

    const data : any = await etiquetaDB.aggregate([
      {
        $match: {
          $or: [
            { nombre: { $regex: new RegExp(`${busqueda}`, "i") } },
            { slug: { $regex: new RegExp(`${busqueda}`, "i") } },
          ],
        },
      },
      {
        $facet: {
          etiquetas: paginacionEtiqueta,
          totalCount: [
            { $count: "total" }
          ]
        }
      },
      {
        $unwind: "$totalCount"
      },
      {
        $project: {
          _id: 0,
          etiquetas: 1,
          totalEtiquetas: "$totalCount.total"
        }
      },
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: ["$totalEtiquetas", porPagina ? parseInt(porPagina) : "$totalEtiquetas"]
            }
          }
        }
      }
    ]);

    return {
      ...data[0],
      pagina
    }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});