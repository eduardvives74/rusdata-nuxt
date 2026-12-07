import { valoracion } from "~~/server/dbModels";

// Panel: listado de reseñas para moderar. ?estado=pendiente|aprobada
export default defineEventHandler(async (event) => {
  try {
    const q = getQuery(event);
    const pagina = parseInt(q.pagina as string) || 1;
    const porPagina = parseInt(q.porPagina as string) || 20;

    const match: any = {};
    if (q.estado === "pendiente") match.aprobada = false;
    if (q.estado === "aprobada") match.aprobada = true;

    const total = await valoracion.countDocuments(match);
    const valoraciones = await valoracion
      .find(match)
      .populate("producto", "nombre slug")
      .sort({ createdAt: -1 })
      .skip((pagina - 1) * porPagina)
      .limit(porPagina)
      .lean();

    return { success: true, valoraciones, total, totalPages: Math.ceil(total / porPagina) || 1, pagina };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { success: false, message: "Algo ha salido mal.", valoraciones: [], totalPages: 1 };
  }
});
