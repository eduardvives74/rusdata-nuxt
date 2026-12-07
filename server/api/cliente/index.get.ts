import { cliente } from "~~/server/dbModels";
import { normalizarRegex } from "~~/server/utils/productosFiltros";

export default defineEventHandler(async (event) => {
  try {
    const { q, tipoDocumento } = getQuery(event);

    // Con ?q= busca por nombre, contacto o documento (cada palabra en cualquier orden)
    if (q) {
      const tokens = String(q).trim().split(/\s+/).filter(Boolean);
      const and: any[] = tokens.map((token) => {
        const rgx = new RegExp(normalizarRegex(token), "i");
        return { $or: [{ nombre: rgx }, { contacto: rgx }, { documento: rgx }] };
      });
      if (tipoDocumento) and.push({ tipoDocumento });
      return await cliente
        .find(and.length ? { $and: and } : {})
        .sort({ updatedAt: -1 })
        .limit(20);
    }

    const data : any = await cliente.find();

    if(!data) {
      return {
        error: true,
        message: 'No se han encontrado clientes.'
      }
    }

    return data
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
      err
    };
  }
});
