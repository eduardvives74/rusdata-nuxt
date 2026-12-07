import { producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  categorias?: string[];
  atributos?: string[];
}

// Facetas cruzadas para Exportar/Importar: conteo de categorías según los valores de
// atributo seleccionados, y atributos/valores disponibles según las categorías seleccionadas.
export default defineEventHandler(async (event) => {
  try {
    const { categorias = [], atributos = [] } = await readBody<IRequestBody>(event);

    const matchAtributos = atributos.length ? { "atributos.items.slug": { $in: atributos } } : {};
    const matchCategorias = categorias.length ? { "categorias.slug": { $in: categorias } } : {};

    const [conteosRes, atributosRes, itemsRes] = await Promise.all([
      productoDB.aggregate([
        { $match: matchAtributos },
        { $unwind: "$categorias" },
        { $group: { _id: { $toString: "$categorias._id" }, count: { $sum: 1 } } },
      ]),
      productoDB.distinct("atributos.slug", matchCategorias),
      productoDB.distinct("atributos.items.slug", matchCategorias),
    ]);

    const conteos: Record<string, number> = {};
    for (const item of conteosRes) if (item._id) conteos[item._id] = item.count;

    return { conteos, atributos: atributosRes, items: itemsRes };
  } catch (err) {
    console.error(err);
    throw createError({ statusCode: 500, message: "Error obteniendo facetas" });
  }
});
