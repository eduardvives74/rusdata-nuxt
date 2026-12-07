import { producto as productoDB } from "~~/server/dbModels";
import { categoriaProducto as categoriaDB } from "~~/server/dbModels";

interface IRequestBody {
  categorias: String[];
  buscarPorMarca: boolean;
}

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;

    const { categorias, buscarPorMarca } = await readBody<IRequestBody>(event);
    const and: any = [];

    if (buscarPorMarca && categorias.length > 0) {
      // Buscamos productos que tengan el atributo de marca y coincida con el slug proporcionado
      and.push({
        atributos: {
          $elemMatch: {
            slug: "marca",
            "items.slug": categorias[0],
          },
        },
      });

      // Agregamos el resto de categorías a la búsqueda
      for (let i = 1; i < categorias.length; i++) {
        if (categorias[i]) {
          and.push({
            "categorias.slug": categorias[i],
          });
        }
      }
    } else {
      // Comportamiento original cuando no se busca por marca
      categorias.forEach((cat) => {
        if (cat) {
          and.push({
            "categorias.slug": cat,
          });
        }
      });
    }

    const paginacionDB: any = [];
    paginacionDB.push({ $skip: (pagina - 1) * porPagina });

    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    // OBTENER DATOS DE CATEGORIA
    const categoriaSlug = buscarPorMarca
      ? categorias[categorias.length - 1]
      : categorias[categorias.length - 1];
    const categoriaProducto: any = await categoriaDB.findOne({
      slug: categoriaSlug,
    });

    // OBTENER PRODUCTOS
    const data: any = await productoDB.aggregate([
      {
        $match: {
          $and: [
            {
              $or: [{ visible: true }, { visible: { $exists: false } }],
            },
            ...and,
          ],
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
          categoriaProducto: categoriaProducto,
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
