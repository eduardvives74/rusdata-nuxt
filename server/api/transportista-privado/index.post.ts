import { transportistaPrivado } from "~~/server/dbModels";

// Guarda/actualiza el chofer de una guía con Transporte Privado (clave: su documento)
export default defineEventHandler(async (event) => {
  const body = await readBody<any>(event);
  const documento = String(body?.rucTransportista || "").trim();

  if (!documento) {
    return { error: true, message: "El documento del chofer es requerido." };
  }

  try {
    await transportistaPrivado.updateOne(
      { rucTransportista: documento },
      {
        $set: {
          documentoTransportista: body.documentoTransportista,
          razonSocialTransportista: body.razonSocialTransportista,
          certificadoHabilitacion: body.certificadoHabilitacion,
          placaTransportista: body.placaTransportista,
          nombreChofer: body.nombreChofer,
          apellidoChofer: body.apellidoChofer,
          licenciaChofer: body.licenciaChofer,
        },
      },
      { upsert: true }
    );
    return { error: false, message: "Transportista registrado." };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, message: "Algo ha salido mal. Intente nuevamente" };
  }
});
