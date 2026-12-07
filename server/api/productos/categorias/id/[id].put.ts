import {
  categoriaProducto as categoriaDB,
  producto as productoDB,
} from "~~/server/dbModels";
import { Types } from "mongoose";
import { slugConverter } from "~~/server/utils/functions";

interface IRequestBody {
  nombre: string;
  slug: string;
  descripcion: string;
  miniatura: string;
  categoriaPadre: object;
  visible: boolean;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre, slug, descripcion, miniatura, categoriaPadre, visible } =
      await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id || '';

    const categoriaActualizada: any = await categoriaDB.findOneAndUpdate(
      { _id: id },
      {
        nombre,
        slug: slug === "" ? slugConverter(nombre) : slug,
        descripcion,
        miniatura,
        categoriaPadre,
        visible,
      },
      { new: true }
    );

    if (categoriaActualizada !== null) {

      const productosConCategoria = await productoDB.find({
        "categorias._id": new Types.ObjectId(id),
      });

      if (productosConCategoria.length > 0) {
        const updatePromises = productosConCategoria.map(
          async (producto: any) => {
            const categoriasActualizadas = producto.categorias.map(
              (cat: any) => {
                if (cat._id.toString() === id.toString()) {
                  return {
                    _id: cat._id,
                    nombre: categoriaActualizada.nombre,
                    slug: categoriaActualizada.slug,
                    descripcion: categoriaActualizada.descripcion,
                    miniatura: categoriaActualizada.miniatura,
                    categoriaPadre: categoriaActualizada.categoriaPadre,
                    visible: categoriaActualizada.visible,
                    createdAt: cat.createdAt,
                    updatedAt: categoriaActualizada.updatedAt,
                    __v: cat.__v,
                  };
                }
                return cat.toObject ? cat.toObject() : cat;
              }
            );
            return await productoDB.findOneAndUpdate(
              { _id: producto._id },
              { categorias: categoriasActualizadas }
            );
          }
        );

        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "editar", entidad: "categoria", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: "Categoría actualizada correctamente",
        productosActualizados: productosConCategoria.length,
      };
    } else {
      return {
        success: false,
        message: "No se pudo actualizar la categoría, intente nuevamente.",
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
