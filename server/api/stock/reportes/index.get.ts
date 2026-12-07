import { ingresoStock } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const periodo: any = query.periodo || "mes"; // mes, trimestre, anio, todo

    const now = new Date();
    let fechaInicio: Date;

    switch (periodo) {
      case "semana":
        fechaInicio = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "mes":
        fechaInicio = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "trimestre":
        fechaInicio = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        break;
      case "anio":
        fechaInicio = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        fechaInicio = new Date(2000, 0, 1);
    }

    // General summary
    const resumen: any = await ingresoStock.aggregate([
      {
        $match: {
          createdAt: { $gte: fechaInicio },
        },
      },
      {
        $group: {
          _id: null,
          total_invertido: { $sum: "$total_compra" },
          ganancia_estimada_total: { $sum: "$ganancia_estimada" },
          total_ingresos: { $sum: 1 },
          total_unidades_ingresadas: { $sum: "$total_unidades" },
        },
      },
    ]);

    // Top products by purchase quantity
    const topProductos: any = await ingresoStock.aggregate([
      {
        $match: {
          createdAt: { $gte: fechaInicio },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.producto_id",
          nombre: { $first: "$items.nombre" },
          sku: { $first: "$items.sku" },
          total_cantidad: { $sum: "$items.cantidad" },
          total_invertido: { $sum: "$items.subtotal_compra" },
          ganancia_estimada: { $sum: "$items.ganancia_total" },
          precio_compra_promedio: { $avg: "$items.precio_compra" },
          precio_venta_promedio: { $avg: "$items.precio_venta" },
        },
      },
      { $sort: { total_cantidad: -1 } },
      { $limit: 20 },
    ]);

    // Monthly investment trend
    const tendenciaMensual: any = await ingresoStock.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(now.getFullYear(), 0, 1) },
        },
      },
      {
        $group: {
          _id: {
            mes: { $month: "$createdAt" },
            anio: { $year: "$createdAt" },
          },
          total_compra: { $sum: "$total_compra" },
          ganancia_estimada: { $sum: "$ganancia_estimada" },
          total_ingresos: { $sum: 1 },
          total_unidades: { $sum: "$total_unidades" },
        },
      },
      { $sort: { "_id.anio": 1, "_id.mes": 1 } },
    ]);

    // Top providers
    const topProveedores: any = await ingresoStock.aggregate([
      {
        $match: {
          createdAt: { $gte: fechaInicio },
        },
      },
      {
        $group: {
          _id: "$proveedor.ruc",
          nombre: { $first: "$proveedor.nombre" },
          ruc: { $first: "$proveedor.ruc" },
          total_compras: { $sum: "$total_compra" },
          cantidad_ingresos: { $sum: 1 },
        },
      },
      { $sort: { total_compras: -1 } },
      { $limit: 10 },
    ]);

    // Products with highest profit margin
    const mejorMargen: any = await ingresoStock.aggregate([
      {
        $match: {
          createdAt: { $gte: fechaInicio },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.producto_id",
          nombre: { $first: "$items.nombre" },
          sku: { $first: "$items.sku" },
          precio_compra_promedio: { $avg: "$items.precio_compra" },
          precio_venta_promedio: { $avg: "$items.precio_venta" },
          ganancia_total: { $sum: "$items.ganancia_total" },
          total_cantidad: { $sum: "$items.cantidad" },
        },
      },
      {
        $addFields: {
          margen_porcentaje: {
            $cond: {
              if: { $gt: ["$precio_compra_promedio", 0] },
              then: {
                $multiply: [
                  {
                    $divide: [
                      { $subtract: ["$precio_venta_promedio", "$precio_compra_promedio"] },
                      "$precio_compra_promedio",
                    ],
                  },
                  100,
                ],
              },
              else: 0,
            },
          },
        },
      },
      { $sort: { margen_porcentaje: -1 } },
      { $limit: 20 },
    ]);

    return {
      resumen: resumen[0] || {
        total_invertido: 0,
        ganancia_estimada_total: 0,
        total_ingresos: 0,
        total_unidades_ingresadas: 0,
      },
      topProductos,
      tendenciaMensual,
      topProveedores,
      mejorMargen,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
