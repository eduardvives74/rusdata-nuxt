import { itemAtributoProducto as itemAtributoDB, producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id;
    
    // Eliminar el item de atributo de la base de datos
    const itemAtributoDeletd = await itemAtributoDB.deleteOne({ _id: id });

    if (itemAtributoDeletd.deletedCount > 0) {
      // Buscar todos los productos que contienen este item de atributo
      const productosConItem = await productoDB.find({
        "atributos.items._id": id
      });

      // Eliminar el item de todos los productos que lo contengan
      if (productosConItem.length > 0) {
        const updatePromises = productosConItem.map(async (producto: any) => {
          // Actualizar los atributos del producto eliminando el item específico
          const atributosActualizados = producto.atributos.map((atributo: any) => {
            // Verificar si este atributo contiene items
            if (atributo.items && atributo.items.length > 0) {
              // Filtrar para eliminar el item específico
              const itemsFiltrados = atributo.items.filter((item: any) => {
                return item._id && item._id.toString() !== id;
              });

              return {
                ...atributo,
                items: itemsFiltrados
              };
            }
            return atributo;
          });

          // Actualizar el producto con los atributos modificados
          return await productoDB.findOneAndUpdate(
            { _id: producto._id },
            { atributos: atributosActualizados }
          );
        });

        // Ejecutar todas las actualizaciones de productos
        await Promise.all(updatePromises);
      }

      await registrarActividad(event, { accion: "eliminar", entidad: "item-atributo", entidadId: id, entidadNombre: nombre });

      return {
        success: true,
        message: `Item de atributo ${nombre} eliminado correctamente`,
        itemAtributoDeletd,
        productosActualizados: productosConItem.length
      };
    } else {
      return {
        success: false,
        message: 'No se pudo eliminar el item de atributo, intente nuevamente.'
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