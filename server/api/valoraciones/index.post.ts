import mongoose from "mongoose";
import { valoracion, producto as productoDB } from "~~/server/dbModels";

const limpiar = (s: any, max: number) => String(s ?? "").replace(/<[^>]*>/g, "").trim().slice(0, max);

// Público: crea una reseña pendiente de moderación.
export default defineEventHandler(async (event) => {
  const body: any = await readBody(event);

  // Honeypot: los bots rellenan el campo oculto "web". Se responde OK sin guardar.
  if (body?.web) return { error: false, message: "¡Gracias! Tu valoración será publicada tras ser revisada." };

  const comentario = limpiar(body?.comentario, 2000);
  const calificacion = Number(body?.calificacion);

  if (!mongoose.isValidObjectId(body?.producto)) return { error: true, message: "Producto no válido." };
  if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) return { error: true, message: "Seleccione una calificación de 1 a 5 estrellas." };
  if (comentario.length < 10) return { error: true, message: "El comentario debe tener al menos 10 caracteres." };

  try {
    if (!(await productoDB.exists({ _id: body.producto }))) return { error: true, message: "Producto no encontrado." };

    await valoracion.create({ producto: body.producto, comentario, calificacion });
    return { error: false, message: "¡Gracias! Tu valoración será publicada tras ser revisada." };
  } catch (err: any) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, message: "Algo ha salido mal. Intente nuevamente." };
  }
});
