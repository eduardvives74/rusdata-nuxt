import { users } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const busqueda: any = query.busqueda ? query.busqueda : false;

    const queryDB: any = [];

    // Configuración de paginación
    const paginacionDB: any = [
      { $skip: (pagina - 1) * porPagina }
    ];
    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    let match = {};

    // Configuración de búsqueda en múltiples campos
    if (busqueda) {
      const searchRegex = { $regex: busqueda, $options: 'i' }; // Búsqueda case-insensitive
      match = {
        ...match,
        $or: [
          { nombre: searchRegex },
          { apellido: searchRegex },
          { usuario: searchRegex },
          { tipo: searchRegex },
          { empresa: searchRegex },
          { direccion: searchRegex },
          { telefono: searchRegex },
          { correo: searchRegex }
        ]
      };
    }

    // Agregar filtro de búsqueda si existe
    if (Object.keys(match).length !== 0 && match.constructor === Object) {
      queryDB.push({
        $match: match
      });
    }

    // Agregación con facet para obtener datos paginados y conteo total
    queryDB.push({
      $facet: {
        usuarios: [
          { $sort: { createdAt: -1 } }, // Ordenar por fecha de creación descendente
          ...paginacionDB
        ],
        totalCount: [
          { $count: "total" }
        ]
      }
    });

    // Desenrollar el conteo total
    queryDB.push({
      $unwind: "$totalCount"
    });

    // Proyección de campos finales
    queryDB.push({
      $project: {
        _id: 0,
        usuarios: {
          $map: {
            input: "$usuarios",
            as: "user",
            in: {
              id: "$$user._id",
              correo: "$$user.correo",
              nombre: "$$user.nombre",
              apellido: "$$user.apellido",
              usuario: "$$user.usuario",
              tipo: "$$user.tipo",
              empresa: "$$user.empresa",
              direccion: "$$user.direccion",
              telefono: "$$user.telefono",
              creadoEn: {
                $ifNull: ["$$user.creadoEn", "$$user.createdAt"]
              },
              actualizadoEn: {
                $ifNull: ["$$user.actualizadoEn", "$$user.updatedAt"]
              },
              avatar: "$$user.avatar"
            }
          }
        },
        totalUsuarios: "$totalCount.total"
      }
    });

    // Agregar cálculo de páginas totales
    queryDB.push({
      $addFields: {
        totalPages: {
          $ceil: {
            $divide: ["$totalUsuarios", porPagina ? parseInt(porPagina) : "$totalUsuarios"]
          }
        }
      }
    });

    const data: any = await users.aggregate(queryDB);

    return {
      ...data[0],
      pagina
    };

  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
      error: err
    };
  }
});