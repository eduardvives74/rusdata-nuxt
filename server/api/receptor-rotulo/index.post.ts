import { receptorRotulo } from "~~/server/dbModels";

// Guarda/actualiza el receptor del rótulo de una guía (clave: su documento)
export default defineEventHandler(async (event) => {
  const body = await readBody<any>(event);
  const documento = String(body?.documento || "").trim();

  if (!documento) {
    return { error: true, message: "El documento del receptor es requerido." };
  }

  try {
    await receptorRotulo.updateOne(
      { documento },
      { $set: { nombre: String(body.nombre ?? "").trim(), celular: String(body.celular ?? "").trim() } },
      { upsert: true }
    );
    return { error: false, message: "Receptor registrado." };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, message: "Algo ha salido mal. Intente nuevamente" };
  }
});
