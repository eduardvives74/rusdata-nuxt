// server/api/pages/[id].put.ts
import { pageBuilder } from "~~/server/dbModels";

interface IRequestBody {
  name?: string;
  slug?: string;
  blocks?: any[];
  status?: 'draft' | 'published';
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  const body = await readBody<IRequestBody>(event);

  try {
    const data: any = await pageBuilder.findByIdAndUpdate(
      id,
      body,
      { new: true }
    );

    if (!data) {
      event.res.statusCode = 404;
      return {
        error: true,
        message: 'Página no encontrada.'
      };
    }

    await registrarActividad(event, { accion: "editar", entidad: "pagina", entidadId: id, entidadNombre: data?.name || body?.name || "" });

    return {
      error: false,
      message: "Se ha actualizado la página correctamente.",
      data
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