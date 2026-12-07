import { atributoProducto as atributoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const id = event?.context?.params?.id;
    const data : any = await atributoDB.findOne({ _id : id });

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