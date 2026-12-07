import {
  etiquetaProducto as etiquetaDB,
  producto as productoDB,
} from "~~/server/dbModels";
import { slugConverter } from "~~/server/utils/functions";
import { Types } from "mongoose";

interface IRequestBody {
  nombre: string;
  slug: string;
  descripcion: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre, slug, descripcion } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id || '';

    const etiquetaActualizada: any = await etiquetaDB.findOneAndUpdate(
      { _id: id },
      {
        nombre,
        slug: slug === "" ? slugConverter(nombre) : slug,
        descripcion,
      },
      { new: true }
    );

    if (etiquetaActualizada !== null) {
      const productosConEtiqueta = await productoDB.find({
        "etiquetas._id": new Types.ObjectId(id),
      });

      if (productosConEtiqueta.length > 0) {
        const updatePromises = productosConEtiqueta.map(
          async (producto: any) => {
            const etiquetasActualizadas = producto.etiquetas.map(
              (etiq: any) => {
                if (etiq._id.toString() === id.toString()) {
                  return {
                    _id: etiq._id,
                    nombre: etiquetaActualizada.nombre,
                    slug: etiquetaActualizada.slug,
                    descripcion: etiquetaActualizada.descripcion,
                    createdAt: etiq.createdAt,
                    updatedAt: etiquetaActualizada.updatedAt,
                    __v: etiq.__v,
                  };
                }
                return etiq.toObject ? etiq.toObject() : etiq;
              }
            );
            return await productoDB.findOneAndUpdate(
              { _id: producto._id },
              { etiquetas: etiquetasActualizadas }
            );
          }
        );

        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "editar", entidad: "etiqueta", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: "Etiqueta actualizada correctamente",
        productosActualizados: productosConEtiqueta.length,
      };
    } else {
      return {
        success: false,
        message: "No se pudo actualizar la etiqueta, intente nuevamente.",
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
