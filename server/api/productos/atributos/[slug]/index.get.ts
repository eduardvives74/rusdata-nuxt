import { atributoProducto as atributoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const slug = event?.context?.params?.slug;
    const data : any = await atributoDB.findOne({ slug });

    if(!data) {
      return {
        error: true,
        message: 'Atributo de producto no encontrado'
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