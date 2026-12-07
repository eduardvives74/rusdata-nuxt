import { producto as productoDB } from "~~/server/dbModels";

// Actualiza solo la gestión de inventario de un producto (modal del listado)
export default defineEventHandler(async (event) => {
  try {
    const id = event?.context?.params?.id;
    const { gestionar_inventario, inventario } = await readBody(event);

    const producto: any = await productoDB.findOneAndUpdate(
      { _id: id },
      { gestionar_inventario, inventario },
      { new: true }
    );

    if (!producto) {
      return { success: false, message: "Producto no encontrado." };
    }

    await registrarActividad(event, { accion: "editar", entidad: "producto", entidadId: id, entidadNombre: `${producto.nombre} (stock)` });

    return { success: true, message: "Stock actualizado correctamente", producto };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { success: false, message: "Algo ha salido mal." };
  }
});
