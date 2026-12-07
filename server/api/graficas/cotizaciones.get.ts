import { Cotizaciones as cotizacionesDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 4);

    const cotizaciones = await cotizacionesDB.find({
      createdAt: { $gte: twoMonthsAgo }
    }).sort({ createdAt: -1 });

    return {
      cotizaciones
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