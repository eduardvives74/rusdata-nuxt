import { itemAtributoProducto as itemAtributoDB } from "~~/server/dbModels";
interface IRequestBody {
  busqueda: String;
}
export default defineEventHandler(async (event) => {
  try {

    const query = getQuery(event)
    const pagina : any = query.pagina ? query.pagina : 1;
    const porPagina : any = query.porPagina ? query.porPagina : false;
    const atributoID: any = query.atributoID ? query.atributoID : false;
    const { busqueda } = await readBody<IRequestBody>(event);

    const paginacionItemAtributo : any = [
      { $skip: (pagina - 1) * porPagina }
    ]
    if (porPagina) {
      paginacionItemAtributo.push({ $limit: parseInt(porPagina) })
    }

    const data : any = await itemAtributoDB.aggregate([
      {
        $match: {
          $or: [
            { nombre: { $regex: new RegExp(`${busqueda}`, "i") } },
            { slug: { $regex: new RegExp(`${busqueda}`, "i") } },
          ],
          $and:  [
            { atributoID }
          ]
        },
      },
      {
        $facet: {
          itemAtributos: paginacionItemAtributo,
          totalItemAtributos: [
            { $count: "total" }
          ]
        }
      },
      {
        $unwind: "$totalItemAtributos"
      },
      {
        $project: {
          _id: 0,
          itemAtributos: 1,
          totalItemAtributos: "$totalItemAtributos.total"
        }
      },
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: ["$totalItemAtributos", porPagina ? parseInt(porPagina) : "$totalItemAtributos"]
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