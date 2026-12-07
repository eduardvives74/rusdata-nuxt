import { configuracionTienda } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const nombre = event?.context?.params?.nombre;
    const data : any = await configuracionTienda.findOne({ nombre: nombre });

    if(!data) {
      return {
        error: true,
        message: 'No se ha encontrado la cofiguracion.',
        configuracion: nombre
      }
    }

    return data
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
      err
    };
  }
});
