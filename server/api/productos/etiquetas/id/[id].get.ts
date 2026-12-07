import { etiquetaProducto as etiquetaDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const id = event?.context?.params?.id;
    const data : any = await etiquetaDB.findOne({ _id : id });

    if(!data) {
      return {
        error: true,
        message: 'Etiqueta de producto no encontrada'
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