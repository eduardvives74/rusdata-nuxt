import { categoriaProducto as categoriaDB, producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  categorias: [];
}

export default defineEventHandler(async (event) => {
  try {
    const { categorias } = await readBody<IRequestBody>(event);
    
    let categoriasEliminadas = 0;
    let productosActualizados = 0;

    // Procesar cada categoría de forma secuencial para mejor control
    for (const categoriaId of categorias) {
      // Eliminar la categoría de la base de datos
      const categoriaDeleted = await categoriaDB.deleteOne({ _id: categoriaId });
      
      if (categoriaDeleted.deletedCount > 0) {
        categoriasEliminadas++;
        
        // Buscar todos los productos que contienen esta categoría
        const productosConCategoria = await productoDB.find({
          "categorias._id": categoriaId
        });

        // Eliminar la categoría de todos los productos que la contengan
        if (productosConCategoria.length > 0) {
          const updatePromises = productosConCategoria.map(async (producto: any) => {
            // Filtrar para eliminar la categoría específica del array de categorías
            const categoriasFiltradas = producto.categorias.filter((categoria: any) => {
              return categoria._id && categoria._id.toString() !== categoriaId;
            });

            // Actualizar el producto con las categorías filtradas
            return await productoDB.findOneAndUpdate(
              { _id: producto._id },
              { categorias: categoriasFiltradas }
            );
          });

          // Ejecutar todas las actualizaciones de productos para esta categoría
          await Promise.all(updatePromises);
          productosActualizados += productosConCategoria.length;
        }
      }
    }

    await registrarActividad(event, { accion: "eliminar", entidad: "categoria", entidadNombre: `${categoriasEliminadas} categorías (eliminación múltiple)` });

    return {
      success: true,
      message: `${categoriasEliminadas} categorías borradas correctamente`,
      categoriasEliminadas,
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