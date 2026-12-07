import { categoriaOrden as categoriaOrdenDB } from "~~/server/dbModels";

interface IRequestBody {
  categoriaId: string;
  orden: string[];
}

export default defineEventHandler(async (event) => {
  try {
    const { categoriaId, orden } = await readBody<IRequestBody>(event);

    await categoriaOrdenDB.findOneAndUpdate(
      { categoriaId },
      { categoriaId, orden },
      { upsert: true, new: true }
    );

    return { success: true, message: "Orden guardado correctamente" };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { code: "ERROR", message: "Algo ha salido mal." };
  }
});
