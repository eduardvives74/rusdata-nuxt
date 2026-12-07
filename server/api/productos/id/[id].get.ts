import { producto as productoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const id = event?.context?.params?.id;
    const data : any = await productoDB.findOne({ _id : id });

    if(!data) {
      return {
        error: true,
        message: 'Producto no encontrado'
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