import {
  itemAtributoProducto as itemAtributoDB,
  producto as productoDB,
} from "~~/server/dbModels";
import { slugConverter } from "~~/server/utils/functions";
import { Types } from "mongoose";

interface IRequestBody {
  nombre: string;
  slug: string;
  atributoID: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre, slug, atributoID } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id || '';

    const itemActualizado: any = await itemAtributoDB.findOneAndUpdate(
      { _id: id },
      {
        nombre,
        slug: slug === "" ? slugConverter(nombre) : slug,
        atributoID,
      },
      { new: true }
    );

    if (itemActualizado !== null) {
      const productosConItem = await productoDB.find({
        "atributos.items._id": new Types.ObjectId(id),
      });

      if (productosConItem.length > 0) {
        const updatePromises = productosConItem.map(async (producto: any) => {
          const atributosActualizados = producto.atributos.map((attr: any) => {
            const itemsActualizados = attr.items.map((item: any) => {
              if (item._id.toString() === id.toString()) {
                return {
                  _id: item._id,
                  nombre: itemActualizado.nombre,
                  slug: itemActualizado.slug,
                  atributoID: itemActualizado.atributoID,
                  createdAt: item.createdAt,
                  updatedAt: itemActualizado.updatedAt,
                  __v: item.__v,
                };
              }
              return item.toObject ? item.toObject() : item;
            });

            return {
              ...(attr.toObject ? attr.toObject() : attr),
              items: itemsActualizados,
            };
          });

          return await productoDB.findOneAndUpdate(
            { _id: producto._id },
            { atributos: atributosActualizados }
          );
        });

        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "editar", entidad: "item-atributo", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: "Item de atributo actualizado correctamente",
        productosActualizados: productosConItem.length,
      };
    } else {
      return {
        success: false,
        message: "No se pudo actualizar el item, intente nuevamente.",
      };
    }
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
