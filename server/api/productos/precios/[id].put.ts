import { producto as productoDB } from "~~/server/dbModels";

// Actualiza solo los precios de un producto (edición rápida del listado)
export default defineEventHandler(async (event) => {
  try {
    const id = event?.context?.params?.id;
    const body = await readBody(event);

    const precio_regular = Number(body.precio_regular);
    const precio_oferta = Number(body.precio_oferta) || 0;
    const precioMinimo =
      body.precioMinimo === null || body.precioMinimo === "" || body.precioMinimo === undefined
        ? null
        : Number(body.precioMinimo);

    if (!(precio_regular > 0) || precio_oferta < 0 || (precioMinimo !== null && !(precioMinimo >= 0))) {
      return { success: false, message: "Precios inválidos." };
    }
    if (precio_oferta && precio_oferta >= precio_regular) {
      return { success: false, message: "El precio de oferta debe ser menor al regular." };
    }
    if (precioMinimo !== null && precioMinimo > (precio_oferta || precio_regular)) {
      return { success: false, message: "El precio mínimo no puede superar el precio de venta." };
    }

    const producto: any = await productoDB.findOneAndUpdate(
      { _id: id },
      { precio_regular, precio_oferta, precioMinimo },
      { new: true }
    );

    if (!producto) {
      return { success: false, message: "Producto no encontrado." };
    }

    await registrarActividad(event, { accion: "editar", entidad: "producto", entidadId: id, entidadNombre: `${producto.nombre} (precios)` });

    return { success: true, message: "Precios actualizados correctamente", producto };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { success: false, message: "Algo ha salido mal." };
  }
});
