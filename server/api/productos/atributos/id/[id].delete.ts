import { atributoProducto as atributoDB, producto as productoDB, itemAtributoProducto as itemAtributoDB } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id;
    
    // Eliminar el atributo de la base de datos
    const atributoDeletd = await atributoDB.deleteOne({ _id: id });

    if (atributoDeletd.deletedCount > 0) {
      // Eliminar todos los items que pertenecen a este atributo
      const itemsEliminados = await itemAtributoDB.deleteMany({ atributoID: id });

      // Buscar todos los productos que contienen este atributo
      const productosConAtributo = await productoDB.find({
        "atributos._id": id
      });

      // Eliminar el atributo de todos los productos que lo contengan
      if (productosConAtributo.length > 0) {
        const updatePromises = productosConAtributo.map(async (producto: any) => {
          // Filtrar para eliminar el atributo específico del array de atributos
          const atributosFiltrados = producto.atributos.filter((atributo: any) => {
            return atributo._id && atributo._id.toString() !== id;
          });

          // Actualizar el producto con los atributos filtrados
          return await productoDB.findOneAndUpdate(
            { _id: producto._id },
            { atributos: atributosFiltrados }
          );
        });

        // Ejecutar todas las actualizaciones de productos
        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "eliminar", entidad: "atributo", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: `Atributo ${nombre} borrado correctamente`,
        atributoDeletd,
        itemsEliminados: itemsEliminados.deletedCount,
        productosActualizados: productosConAtributo.length
      };
    } else {
      return {
        success: false,
        message: 'No se pudo eliminar el atributo, intente nuevamente.'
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