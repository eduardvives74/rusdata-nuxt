import { Cotizaciones } from "~~/server/dbModels";
import { crearRotuloGuia, valoresRotulo } from "~~/server/utils/rotulo-guia";

// Vista previa del editor: renderiza la plantilla recibida con la última guía emitida
// (o con los nombres de los campos si aún no hay ninguna).
export default defineEventHandler(async (event) => {
  const { plantilla } = await readBody(event);
  if (!plantilla?.elementos) throw createError({ statusCode: 400, message: "Plantilla inválida" });

  const ultima: any = await Cotizaciones.findOne({
    "documentosCondiciones.documento": "GUIA DE REMISION ELECTRONICA",
    documento: { $ne: null },
  }).sort({ createdAt: -1 }).lean();

  const pdf = await crearRotuloGuia(plantilla, ultima ? await valoresRotulo(ultima) : null);
  setHeaders(event, { "Content-Type": "application/pdf", "Content-Length": pdf.length });
  return pdf;
});
