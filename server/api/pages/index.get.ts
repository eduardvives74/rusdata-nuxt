import { pageBuilder } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const data: any = await pageBuilder.find().sort({ updatedAt: -1 });

    if (!data) {
      return {
        error: true,
        message: 'No se han encontrado páginas.'
      }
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