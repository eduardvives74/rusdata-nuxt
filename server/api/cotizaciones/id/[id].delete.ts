import { Cotizaciones as cotizacionesDB } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id;
    const cotizacionDeleted = await cotizacionesDB.deleteOne({ _id : id });

    await registrarActividad(event, { accion: "eliminar", entidad: "cotizacion", entidadId: id, entidadNombre: nombre });

    return {
      success: true,
      message: `Cotización ${nombre} borrada correctamente`,
      cotizacionDeleted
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