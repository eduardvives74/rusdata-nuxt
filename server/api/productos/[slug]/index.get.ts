import { producto as productoDB } from "~~/server/dbModels";
import { isValidObjectId } from "mongoose";

// Ventas dirigidas/cruzadas pueden guardarse como objeto ({ _id }) o string (_id o sku desde CSV)
const resolverRelacionados = async (listas: any[][]) => {
  const refs = listas.flat().map((r: any) => String(r?._id ?? r ?? "")).filter(Boolean);
  if (refs.length === 0) return listas.map(() => []);

  const productos: any[] = await productoDB
    .find({
      $and: [
        { $or: [{ _id: { $in: refs.filter(isValidObjectId) } }, { sku: { $in: refs } }] },
        { $or: [{ visible: true }, { visible: { $exists: false } }] },
      ],
    })
    .select("-precioMinimo")
    .lean();

  const porRef = new Map<string, any>();
  productos.forEach((p) => {
    porRef.set(String(p._id), p);
    if (p.sku) porRef.set(p.sku, p);
  });

  return listas.map((lista) =>
    lista.map((r: any) => porRef.get(String(r?._id ?? r))).filter(Boolean)
  );
};

export default defineEventHandler(async (event) => {
  try {
    const slug : any = event?.context?.params?.slug;
    const data : any = await productoDB.findOne({ slug: decodeURIComponent(slug) }).select('-precioMinimo');

    if(!data) {
      return {
        error: true,
        message: 'Producto no encontrado'
      }
    }

    const [ventas_dirigidas, ventas_cruzadas, productos_compatibles] = await resolverRelacionados([
      data.ventas_dirigidas || [],
      data.ventas_cruzadas || [],
      data.productos_compatibles || [],
    ]);

    return { ...data.toJSON(), ventas_dirigidas, ventas_cruzadas, productos_compatibles }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
