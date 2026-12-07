import { atributoProducto as atributoDB } from "~~/server/dbModels";
interface IRequestBody {
  busqueda: String;
}
export default defineEventHandler(async (event) => {
  try {

    const query = getQuery(event)
    const pagina : any = query.pagina ? query.pagina : 1;
    const porPagina : any = query.porPagina ? query.porPagina : false;
    const { busqueda } = await readBody<IRequestBody>(event);

    const paginacionAtributo : any = [
      { $skip: (pagina - 1) * porPagina }
    ]
    if (porPagina) {
      paginacionAtributo.push({ $limit: parseInt(porPagina) })
    }

    const data : any = await atributoDB.aggregate([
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
          atributos: paginacionAtributo,
          totalAtributos: [
            { $count: "total" }
          ]
        }
      },
      {
        $unwind: "$totalAtributos"
      },
      {
        $project: {
          _id: 0,
          atributos: 1,
          totalAtributos: "$totalAtributos.total"
        }
      },
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: ["$totalAtributos", porPagina ? parseInt(porPagina) : "$totalAtributos"]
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