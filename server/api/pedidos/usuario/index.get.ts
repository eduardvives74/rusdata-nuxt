import { pedido as pedidoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  // Solo los pedidos del usuario de la sesión; el `correo` del query se ignora.
  const user = await requireUser(event)
  try {

    const query = getQuery(event)
    const pagina : any = query.pagina ? query.pagina : 1;
    const porPagina : any = query.porPagina ? query.porPagina : false;
    const correo : any = String(user.correo || ''); // nunca null: no casar pedidos sin correo


    const queryDB : any= []

    const paginacionDB : any = [
      { $skip: (pagina - 1) * porPagina }
    ]
    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) })
    }

    let match = {
      'correo' : correo
    }

    if (Object.keys(match).length !== 0 && match.constructor === Object) {
      queryDB.push({
        $match: match
      })
    }

    queryDB.push({
      $facet: {
        pedidos: [{ $sort: { createdAt: -1} }, ...paginacionDB],
        totalCount: [
          { $count: "total" }
        ]
      }
    })

    queryDB.push({
      $unwind: "$totalCount"
    })

    queryDB.push({
      $project: {
        _id: 0,
        pedidos: 1,
        totalProductos: "$totalCount.total"
      }
    })

    queryDB.push({
      $addFields: {
        totalPages: {
          $ceil: {
            $divide: ["$totalProductos", porPagina ? parseInt(porPagina) : "$totalProductos"]
          }
        }
      }
    })

    const data : any = await pedidoDB.aggregate(queryDB);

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