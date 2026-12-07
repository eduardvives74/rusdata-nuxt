import { ingresoStock, producto as productoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, "id");

    const ingreso: any = await ingresoStock.findOne({ _id: id });

    if (!ingreso) {
      event.res.statusCode = 404;
      return {
        success: false,
        message: "Ingreso de stock no encontrado.",
      };
    }

    // Revert inventory quantities
    for (const item of ingreso.items) {
      if (item.producto_id) {
        await productoDB.findOneAndUpdate(
          { _id: item.producto_id },
          { $inc: { "inventario.cantidad_producto": -item.cantidad } }
        );
      }
    }

    await ingresoStock.deleteOne({ _id: id });

    await registrarActividad(event, { accion: "eliminar", entidad: "ingreso-stock", entidadId: id, entidadNombre: `Ingreso #${ingreso?.numero_ingreso ?? ""} - ${ingreso?.numero_comprobante || ingreso?.proveedor?.nombre || ""}`.trim() });

    return {
      success: true,
      message: "Ingreso de stock eliminado correctamente.",
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      success: false,
      message: "Algo ha salido mal.",
    };
  }
});
