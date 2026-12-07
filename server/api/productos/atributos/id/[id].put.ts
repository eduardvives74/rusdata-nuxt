import {
  atributoProducto as atributoDB,
  producto as productoDB,
} from "~~/server/dbModels";
import { slugConverter } from "~~/server/utils/functions";
import { Types } from "mongoose";

interface IRequestBody {
  nombre: string;
  slug: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre, slug } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id || '';

    const atributoActualizado: any = await atributoDB.findOneAndUpdate(
      { _id: id },
      {
        nombre,
        slug: slug === "" ? slugConverter(nombre) : slug,
      },
      { new: true }
    );

    if (atributoActualizado !== null) {
      const productosConAtributo = await productoDB.find({
        "atributos._id": new Types.ObjectId(id),
      });

      if (productosConAtributo.length > 0) {
        const updatePromises = productosConAtributo.map(
          async (producto: any) => {
            const atributosActualizados = producto.atributos.map(
              (attr: any) => {
                if (attr._id.toString() === id.toString()) {
                  return {
                    _id: attr._id,
                    nombre: atributoActualizado.nombre,
                    slug: atributoActualizado.slug,
                    items: attr.items,
                    createdAt: attr.createdAt,
                    updatedAt: atributoActualizado.updatedAt,
                    __v: attr.__v,
                  };
                }
                return attr.toObject ? attr.toObject() : attr;
              }
            );
            return await productoDB.findOneAndUpdate(
              { _id: producto._id },
              { atributos: atributosActualizados }
            );
          }
        );

        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "editar", entidad: "atributo", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: "Atributo actualizado correctamente",
        productosActualizados: productosConAtributo.length,
      };
    } else {
      return {
        success: false,
        message: "No se pudo actualizar el atributo, intente nuevamente.",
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