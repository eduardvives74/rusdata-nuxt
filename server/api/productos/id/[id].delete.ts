import { producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { nombre } = await readBody<IRequestBody>(event);

    const id = event?.context?.params?.id;
    const productoDeletd = await productoDB.deleteOne({ _id : id });

    await registrarActividad(event, { accion: "eliminar", entidad: "producto", entidadId: id, entidadNombre: nombre });

    return {
      success: true,
      message: `Producto ${nombre} borrado correctamente`,
      productoDeletd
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