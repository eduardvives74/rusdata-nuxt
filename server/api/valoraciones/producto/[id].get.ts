import mongoose from "mongoose";
import { valoracion } from "~~/server/dbModels";

// Público: reseñas aprobadas de un producto + resumen (promedio y conteo por estrella).
export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, "id") as string;
    if (!mongoose.isValidObjectId(id)) return { valoraciones: [], total: 0, promedio: 0, distribucion: {} };

    const valoraciones = await valoracion
      .find({ producto: id, aprobada: true })
      .select("-correo")
      .sort({ createdAt: -1 })
      .lean();

    const distribucion: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let suma = 0;
    for (const v of valoraciones as any[]) {
      distribucion[v.calificacion]++;
      suma += v.calificacion;
    }
    const total = valoraciones.length;

    return {
      valoraciones,
      total,
      promedio: total ? Math.round((suma / total) * 10) / 10 : 0,
      distribucion,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { valoraciones: [], total: 0, promedio: 0, distribucion: {} };
  }
});
