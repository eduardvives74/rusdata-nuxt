import { categoriaOrden as categoriaOrdenDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const categoriaId = event?.context?.params?.categoriaId;
    const data: any = await categoriaOrdenDB.findOne({ categoriaId });
    return { orden: data?.orden || [] };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { code: "ERROR", message: "Algo ha salido mal." };
  }
});
