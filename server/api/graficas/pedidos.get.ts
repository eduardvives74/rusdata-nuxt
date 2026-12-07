import { pedido as pedidoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 4);

    const pedidos = await pedidoDB.find({
      createdAt: { $gte: twoMonthsAgo }
    }).sort({ createdAt: -1 });

    return {
      pedidos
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