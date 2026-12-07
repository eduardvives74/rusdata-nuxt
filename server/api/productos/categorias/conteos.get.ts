import { producto as productoDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const result = await productoDB.aggregate([
      { $unwind: { path: "$categorias", preserveNullAndEmptyArrays: false } },
      { $addFields: { "_idStr": { $toString: "$categorias._id" } } },
      { $group: { _id: "$_idStr", count: { $sum: 1 } } },
    ]);

    const conteos: Record<string, number> = {};
    for (const item of result) {
      if (item._id) {
        conteos[item._id] = item.count;
      }
    }

    return conteos;
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {};
  }
});
