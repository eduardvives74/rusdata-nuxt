import { etiquetaProducto as etiquetaDB, producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  etiquetas: [];
}

export default defineEventHandler(async (event) => {
  try {
    const { etiquetas } = await readBody<IRequestBody>(event);
    
    let etiquetasEliminadas = 0;
    let productosActualizados = 0;

    // Procesar cada etiqueta de forma secuencial para mejor control
    for (const etiquetaId of etiquetas) {
      // Eliminar la etiqueta de la base de datos
      const etiquetaDeletd = await etiquetaDB.deleteOne({ _id: etiquetaId });
      
      if (etiquetaDeletd.deletedCount > 0) {
        etiquetasEliminadas++;
        
        // Buscar todos los productos que contienen esta etiqueta
        const productosConEtiqueta = await productoDB.find({
          "etiquetas._id": etiquetaId
        });

        // Eliminar la etiqueta de todos los productos que la contengan
        if (productosConEtiqueta.length > 0) {
          const updatePromises = productosConEtiqueta.map(async (producto: any) => {
            // Filtrar para eliminar la etiqueta específica del array de etiquetas
            const etiquetasFiltradas = producto.etiquetas.filter((etiqueta: any) => {
              return etiqueta._id && etiqueta._id.toString() !== etiquetaId;
            });

            // Actualizar el producto con las etiquetas filtradas
            return await productoDB.findOneAndUpdate(
              { _id: producto._id },
              { etiquetas: etiquetasFiltradas }
            );
          });

          // Ejecutar todas las actualizaciones de productos para esta etiqueta
          await Promise.all(updatePromises);
          productosActualizados += productosConEtiqueta.length;
        }
      }
    }

    await registrarActividad(event, { accion: "eliminar", entidad: "etiqueta", entidadNombre: `${etiquetasEliminadas} etiquetas (eliminación múltiple)` });

    return {
      success: true,
      message: `${etiquetasEliminadas} etiquetas borradas correctamente`,
      etiquetasEliminadas,
      productosActualizados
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