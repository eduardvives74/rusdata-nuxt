// server/api/pages/[id].delete.ts
import { pageBuilder } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');

  try {
    const data: any = await pageBuilder.findByIdAndDelete(id);

    if (!data) {
      event.res.statusCode = 404;
      return {
        error: true,
        message: 'Página no encontrada.'
      };
    }

    await registrarActividad(event, { accion: "eliminar", entidad: "pagina", entidadId: id, entidadNombre: data?.name || "" });

    return {
      error: false,
      message: "Se ha eliminado la página correctamente."
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
      err,
    };
  }
});