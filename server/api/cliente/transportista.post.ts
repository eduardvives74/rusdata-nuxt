import { cliente } from "~~/server/dbModels";

// Registra el transportista de una guía para reutilizarlo luego en los buscadores.
// $setOnInsert: si el RUC ya existe (p. ej. es cliente) no se pisa ningún dato.
export default defineEventHandler(async (event) => {
  const { documento, nombre } = await readBody<{ documento: string; nombre: string }>(event);

  if (!documento || !nombre) {
    return { error: true, message: "RUC y razón social son requeridos." };
  }

  try {
    await cliente.updateOne(
      { documento: String(documento).trim() },
      { $setOnInsert: { tipoDocumento: "RUC", nombre: String(nombre).trim() } },
      { upsert: true }
    );
    return { error: false, message: "Transportista registrado." };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, message: "Algo ha salido mal. Intente nuevamente" };
  }
});
