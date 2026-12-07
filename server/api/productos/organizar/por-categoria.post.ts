import { producto as productoDB } from "~~/server/dbModels";
import { Types } from "mongoose";

interface IRequestBody {
  categoriaSlug: string;
  categoriaId?: string;
}

export default defineEventHandler(async (event) => {
  try {
    const { categoriaSlug, categoriaId } = await readBody<IRequestBody>(event);

    const orQuery: any[] = [];
    if (categoriaSlug) {
      orQuery.push({ "categorias.slug": categoriaSlug });
    }
    if (categoriaId) {
      try {
        orQuery.push({ "categorias._id": new Types.ObjectId(categoriaId) });
      } catch {}
    }

    if (orQuery.length === 0) {
      return { productos: [] };
    }

    const productos: any = await productoDB
      .find({ $or: orQuery })
      .sort({ createdAt: -1 })
      .select(
        "_id nombre slug sku precio_regular precio_oferta imagenPrincipal categorias visible"
      );

    console.log(`[organizar] categoría "${categoriaSlug}" → ${productos.length} productos`);

    return { productos };
  } catch (err) {
    console.error("[organizar] error:", err);
    event.res.statusCode = 500;
    return { code: "ERROR", message: "Algo ha salido mal." };
  }
});
