import { Cotizaciones as cotizacionesDB } from "~~/server/dbModels";

interface IRequestBody {
  cotizaciones: [];
}

export default defineEventHandler(async (event) => {
  try {
    const { cotizaciones } = await readBody<IRequestBody>(event);
    cotizaciones.forEach( async cotizacion => {
      await cotizacionesDB.deleteOne({ _id : cotizacion });
    })

    await registrarActividad(event, { accion: "eliminar", entidad: "cotizacion", entidadNombre: `${cotizaciones.length} documentos (eliminación múltiple)` });

    return {
      success: true,
      message: `Cotizaciones borrada correctamente`,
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