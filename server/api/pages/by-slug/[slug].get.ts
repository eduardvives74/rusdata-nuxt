// server/api/page-builder/by-slug/[slug].get.ts
import { pageBuilder } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug');

  try {
    const data: any = await pageBuilder.findOne({ slug, status: 'published' });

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