import { receptorRotulo } from "~~/server/dbModels";
import { normalizarRegex } from "~~/server/utils/productosFiltros";

// ?q= busca por nombre, documento o celular (cada palabra en cualquier orden)
export default defineEventHandler(async (event) => {
  try {
    const tokens = String(getQuery(event).q || "").trim().split(/\s+/).filter(Boolean);
    const and = tokens.map((token) => {
      const rgx = new RegExp(normalizarRegex(token), "i");
      return { $or: [{ nombre: rgx }, { documento: rgx }, { celular: rgx }] };
    });

    return await receptorRotulo
      .find(and.length ? { $and: and } : {})
      .sort({ updatedAt: -1 })
      .limit(20);
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, message: "Algo ha salido mal." };
  }
});
