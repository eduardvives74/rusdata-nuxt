import { categoriaProducto as categoriaDB, producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id;
    
    // Eliminar la categoría de la base de datos
    const categoriaDeleted = await categoriaDB.deleteOne({ _id: id });

    if (categoriaDeleted.deletedCount > 0) {
      // Buscar todos los productos que contienen esta categoría
      const productosConCategoria = await productoDB.find({
        "categorias._id": id
      });

      // Eliminar la categoría de todos los productos que la contengan
      if (productosConCategoria.length > 0) {
        const updatePromises = productosConCategoria.map(async (producto: any) => {
          // Filtrar para eliminar la categoría específica del array de categorías
          const categoriasFiltradas = producto.categorias.filter((categoria: any) => {
            return categoria._id && categoria._id.toString() !== id;
          });

          // Actualizar el producto con las categorías filtradas
          return await productoDB.findOneAndUpdate(
            { _id: producto._id },
            { categorias: categoriasFiltradas }
          );
        });

        // Ejecutar todas las actualizaciones de productos
        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "eliminar", entidad: "categoria", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: `Categoria ${nombre} borrada correctamente`,
        categoriaDeleted,
        productosActualizados: productosConCategoria.length
      };
    } else {
      return {
        success: false,
        message: 'No se pudo eliminar la categoría, intente nuevamente.'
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