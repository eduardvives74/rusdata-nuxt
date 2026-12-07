import { Cotizaciones as cotizacionesDB } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const body = await readBody(event);
    const pagina: any = query.pagina ? query.pagina : 1;
    const porPagina: any = query.porPagina ? query.porPagina : false;
    const tipoDocumento: any = query.tipoDocumento ? query.tipoDocumento : null;
    const busqueda = body.busqueda || "";
    const filtros = body.filtros || {};

    const paginacionDB: any = [];
    const matchStage: any = {};

    if (tipoDocumento && tipoDocumento !== "TODOS") {
      matchStage["documentosCondiciones.documento"] = tipoDocumento;
    }

    if (busqueda && busqueda.trim() !== "") {
      matchStage.$or = [
        { "informacionCliente.nombre": { $regex: busqueda, $options: "i" } },
        { "informacionCliente.documento": { $regex: busqueda, $options: "i" } },
        { "documento.serie": { $regex: busqueda, $options: "i" } },
        { "documento.numero": { $regex: busqueda, $options: "i" } },
      ];
    }

    if (filtros.serie && filtros.serie.trim() !== "") {
      matchStage["documento.serie"] = { $regex: filtros.serie, $options: "i" };
    }

    if (
      filtros.numeroSerie !== null &&
      filtros.numeroSerie !== undefined &&
      filtros.numeroSerie !== ""
    ) {
      matchStage.$expr = {
        $regexMatch: {
          input: { $toString: "$documento.numero" },
          regex: filtros.numeroSerie.toString(),
          options: "i",
        },
      };
    }

    if (filtros.numeroDocumento && filtros.numeroDocumento.trim() !== "") {
      matchStage["informacionCliente.documento"] = {
        $regex: filtros.numeroDocumento,
        $options: "i",
      };
    }

    if (filtros.nombre && filtros.nombre.trim() !== "") {
      matchStage["informacionCliente.nombre"] = {
        $regex: filtros.nombre,
        $options: "i",
      };
    }

    if (filtros.fechaDesde || filtros.fechaHasta) {
      matchStage.createdAt = {};
      if (filtros.fechaDesde) {
        matchStage.createdAt.$gte = new Date(filtros.fechaDesde);
      }
      if (filtros.fechaHasta) {
        const fechaHasta = new Date(filtros.fechaHasta);
        fechaHasta.setHours(23, 59, 59, 999);
        matchStage.createdAt.$lte = fechaHasta;
      }
    }

    if (filtros.condicion && filtros.condicion.trim() !== "") {
      matchStage["documentosCondiciones.condicion"] = filtros.condicion;
    }

    if (filtros.moneda && filtros.moneda.trim() !== "") {
      matchStage["monedaCotizacion.value"] = filtros.moneda;
    }

    if (filtros.direccion && filtros.direccion.trim() !== "") {
      matchStage["informacionCliente.direccion"] = {
        $regex: filtros.direccion,
        $options: "i",
      };
    }

    if (filtros.correo && filtros.correo.trim() !== "") {
      matchStage["informacionCliente.correo"] = {
        $regex: filtros.correo,
        $options: "i",
      };
    }

    if (filtros.telefono && filtros.telefono.trim() !== "") {
      matchStage["informacionCliente.telefono"] = {
        $regex: filtros.telefono,
        $options: "i",
      };
    }

    if (filtros.contacto && filtros.contacto.trim() !== "") {
      matchStage["informacionCliente.contacto"] = {
        $regex: filtros.contacto,
        $options: "i",
      };
    }

    if (filtros.formaPago && filtros.formaPago.trim() !== "") {
      matchStage["documentosCondiciones.formaPago"] = {
        $regex: filtros.formaPago,
        $options: "i",
      };
    }

    if (
      filtros.montoMin !== null &&
      filtros.montoMin !== undefined &&
      filtros.montoMin !== ""
    ) {
      if (!matchStage.montoTotal) matchStage.montoTotal = {};
      matchStage.montoTotal.$gte = parseFloat(filtros.montoMin);
    }

    if (
      filtros.montoMax !== null &&
      filtros.montoMax !== undefined &&
      filtros.montoMax !== ""
    ) {
      if (!matchStage.montoTotal) matchStage.montoTotal = {};
      matchStage.montoTotal.$lte = parseFloat(filtros.montoMax);
    }

    paginacionDB.push({ $skip: (pagina - 1) * porPagina });

    if (porPagina) {
      paginacionDB.push({ $limit: parseInt(porPagina) });
    }

    const pipeline: any = [
      {
        $facet: {
          cotizaciones: [
            ...(Object.keys(matchStage).length > 0
              ? [{ $match: matchStage }]
              : []),
            { $sort: { createdAt: -1 } },
            ...paginacionDB,
          ],
          totalCount: [
            ...(Object.keys(matchStage).length > 0
              ? [{ $match: matchStage }]
              : []),
            { $count: "total" },
          ],
        },
      },
      {
        $unwind: {
          path: "$totalCount",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          cotizaciones: 1,
          totalCotizaciones: { $ifNull: ["$totalCount.total", 0] },
        },
      },
      {
        $addFields: {
          totalPages: {
            $ceil: {
              $divide: [
                "$totalCotizaciones",
                porPagina
                  ? parseInt(porPagina)
                  : { $max: ["$totalCotizaciones", 1] },
              ],
            },
          },
        },
      },
    ];

    const data: any = await cotizacionesDB.aggregate(pipeline);

    return {
      ...data[0],
      pagina,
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
