import { valoracion } from "~~/server/dbModels";

// Panel: aprobar / despublicar una reseña. Body: { aprobada: boolean }
export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, "id");
    const { aprobada } = await readBody(event);
    const v: any = await valoracion.findByIdAndUpdate(id, { aprobada: !!aprobada }, { new: true }).populate("producto", "nombre");
    if (!v) return { error: true, message: "Valoración no encontrada." };

    await registrarActividad(event, { accion: "editar", entidad: "valoracion", entidadId: v._id, entidadNombre: `${aprobada ? "Aprobó" : "Despublicó"} valoración de ${v.nombre} en ${v.producto?.nombre}` });
    return { error: false, valoracion: v };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, message: "Algo ha salido mal." };
  }
});
