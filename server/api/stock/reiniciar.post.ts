import { producto as productoDB } from "~~/server/dbModels";

// Pone en 0 la cantidad de stock de todos los productos
export default defineEventHandler(async (event) => {
  try {
    const result: any = await productoDB.updateMany(
      { inventario: { $exists: true, $ne: null } },
      { $set: { "inventario.cantidad_producto": 0 } }
    );

    await registrarActividad(event, { accion: "editar", entidad: "stock", entidadNombre: `Reinicio de stock (${result.modifiedCount} productos)` });

    return {
      error: false,
      message: `Stock reiniciado: ${result.modifiedCount} productos actualizados.`,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
    };
  }
});
