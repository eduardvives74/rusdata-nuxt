import { etiquetaProducto as etiquetaDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const slug = event?.context?.params?.slug;
    const data : any = await etiquetaDB.findOne({ slug });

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