import { Cotizaciones } from "~~/server/dbModels";
import { crearRotuloGuia, getPlantillaRotulo, valoresRotulo } from "~~/server/utils/rotulo-guia";

// Rótulo A4 de una guía de remisión: /api/rotulo-guia/pdf?id=<cotizacion>
export default defineEventHandler(async (event) => {
  const { id } = getQuery(event);
  const data: any = await Cotizaciones.findById(id).lean().catch(() => null);
  if (!data) throw createError({ statusCode: 404, message: "Guía no encontrada" });

  const pdf = await crearRotuloGuia(await getPlantillaRotulo(), await valoresRotulo(data));
  const nombre = data.documento ? `rotulo-${data.documento.serie}-${data.documento.numero}` : "rotulo";
  setHeaders(event, {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename=${nombre}.pdf`,
    "Content-Length": pdf.length,
  });
  return pdf;
});
