import { cliente } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const documento = getRouterParam(event, "documento");
    const numero = getRouterParam(event, "numero");

    if (!documento) {
      event.res.statusCode = 400;
      return {
        code: "ERROR",
        message: "El documento es requerido",
      };
    }

    if (!numero) {
      event.res.statusCode = 400;
      return {
        code: "ERROR",
        message: "El numero es requerido",
      };
    }

    const data : any = await cliente.findOne({
      tipoDocumento: documento.toUpperCase(),
      documento: numero
    });

    if(!data) {
      return {
        error: true,
        message: 'No se ha encontrado el cliente.'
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