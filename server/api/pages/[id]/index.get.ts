// server/api/pages/[id].get.ts
import { pageBuilder } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');

  try {
    const data: any = await pageBuilder.findById(id);

    if (!data) {
      event.res.statusCode = 404;
      return {
        error: true,
        message: 'Página no encontrada.'
      };
    }

    return data;
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
      err
    };
  }
});