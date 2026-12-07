import { ingresoStock } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const busqueda: any = query.busqueda ? query.busqueda : "";

    if (!busqueda || busqueda.length < 2) {
      return { proveedores: [] };
    }

    const proveedores: any = await ingresoStock.aggregate([
      {
        $match: {
          $or: [
            { "proveedor.nombre": { $regex: new RegExp(`${busqueda}`, "i") } },
            { "proveedor.ruc": { $regex: new RegExp(`${busqueda}`, "i") } },
          ],
        },
      },
      {
        $group: {
          _id: "$proveedor.ruc",
          nombre: { $last: "$proveedor.nombre" },
          ruc: { $last: "$proveedor.ruc" },
          contacto: { $last: "$proveedor.contacto" },
          total_compras: { $sum: 1 },
        },
      },
      { $sort: { total_compras: -1 } },
      { $limit: 10 },
    ]);

    return { proveedores };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
