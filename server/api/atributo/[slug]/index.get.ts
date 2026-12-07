import { atributoProducto as atributoDB } from "~~/server/dbModels";
import { itemAtributoProducto as itemAtributoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    // Obtener el slug del atributo de los parámetros de la URL
    const slug = getRouterParam(event, "slug");

    if (!slug) {
      event.res.statusCode = 400;
      return {
        code: "ERROR",
        message: "El slug del atributo es requerido",
      };
    }

    // Primero obtenemos el atributo por su slug
    const atributo: any = await atributoDB.findOne({ slug: slug });

    if (!atributo) {
      event.res.statusCode = 404;
      return {
        code: "ERROR",
        message: "Atributo no encontrado",
      };
    }

    // Luego buscamos todos los items que tengan ese atributoID
    const items = await itemAtributoDB
      .find({
        atributoID: atributo._id,
      })
      .sort({ nombre: 1 });

    return {
      atributo,
      items,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal",
    };
  }
});
