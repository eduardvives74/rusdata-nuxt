import { configuracionTienda } from "../../../dbModels";

interface IRequestBody {
  valores: object;
}
export default defineEventHandler(async (event) => {
  try {
    const { valores } = await readBody<IRequestBody>(event);
    const nombre = event?.context?.params?.nombre;

    // Validate input parameters
    if (!valores) {
      event.res.statusCode = 400;
      return {
        error: true,
        message: "Por favor ingrese la configuración.",
      };
    }

    if (!nombre) {
      event.res.statusCode = 400;
      return {
        error: true,
        message: "Nombre de configuración no especificado.",
      };
    }

    const configData: any = await configuracionTienda.findOne({
      nombre: nombre,
    });

    if (configData) {
      const data: any = await configuracionTienda.findOneAndUpdate(
        { nombre: nombre },
        {
          valores,
        }
      );
    } else {
      const data: any = await configuracionTienda.create({
        nombre: nombre,
        valores,
      });
    }

    await registrarActividad(event, { accion: "editar", entidad: "configuracion", entidadNombre: nombre });

    return {
      error: false,
      message: "Se ha actualizado la configuracion correctamente.",
    };
  } catch (err) {
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
      err,
    };
  }
});
