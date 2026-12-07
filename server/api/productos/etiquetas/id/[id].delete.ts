// /Users/eduardvives/Proyectos/compuandina-nuxt/server/api/productos/etiquetas/id/[id].delete.ts
import { etiquetaProducto as etiquetaDB, producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id;
    
    // Eliminar la etiqueta de la base de datos
    const etiquetaDeletd = await etiquetaDB.deleteOne({ _id: id });

    if (etiquetaDeletd.deletedCount > 0) {
      // Buscar todos los productos que contienen esta etiqueta
      const productosConEtiqueta = await productoDB.find({
        "etiquetas._id": id
      });

      // Eliminar la etiqueta de todos los productos que la contengan
      if (productosConEtiqueta.length > 0) {
        const updatePromises = productosConEtiqueta.map(async (producto: any) => {
          // Filtrar para eliminar la etiqueta específica del array de etiquetas
          const etiquetasFiltradas = producto.etiquetas.filter((etiqueta: any) => {
            return etiqueta._id && etiqueta._id.toString() !== id;
          });

          // Actualizar el producto con las etiquetas filtradas
          return await productoDB.findOneAndUpdate(
            { _id: producto._id },
            { etiquetas: etiquetasFiltradas }
          );
        });

        // Ejecutar todas las actualizaciones de productos
        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "eliminar", entidad: "etiqueta", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: `Etiqueta ${nombre} borrada correctamente`,
        etiquetaDeletd,
        productosActualizados: productosConEtiqueta.length
      };
    } else {
      return {
        success: false,
        message: 'No se pudo eliminar la etiqueta, intente nuevamente.'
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