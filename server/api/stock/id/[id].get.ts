import { ingresoStock } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, "id");

    const data: any = await ingresoStock.findOne({ _id: id });

    if (!data) {
      event.res.statusCode = 404;
      return {
        error: true,
        message: "Ingreso de stock no encontrado.",
      };
    }

    return data;
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
