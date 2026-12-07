import { producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  productos: [];
}

export default defineEventHandler(async (event) => {
  try {
    const { productos } = await readBody<IRequestBody>(event);
    productos.forEach( async producto => {
      await productoDB.deleteOne({ _id : producto });
    })

    await registrarActividad(event, { accion: "eliminar", entidad: "producto", entidadNombre: `${productos.length} productos (eliminación múltiple)` });

    return {
      success: true,
      message: `Etiquetas borrada correctamente`,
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