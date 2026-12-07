import { valoracion } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const v: any = await valoracion.findByIdAndDelete(getRouterParam(event, "id")).populate("producto", "nombre");
    if (!v) return { error: true, message: "Valoración no encontrada." };

    await registrarActividad(event, { accion: "eliminar", entidad: "valoracion", entidadId: v._id, entidadNombre: `Valoración de ${v.nombre} en ${v.producto?.nombre}` });
    return { error: false };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, message: "Algo ha salido mal." };
  }
});
