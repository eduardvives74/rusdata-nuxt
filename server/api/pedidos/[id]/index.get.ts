import { pedido as pedidoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const id = event?.context?.params?.id;
    const data : any = await pedidoDB.findOne({ nPedido : id });

    if(!data) {
      return {
        error: true,
        message: 'Pedido no encontrado'
      }
    }

    return data
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});