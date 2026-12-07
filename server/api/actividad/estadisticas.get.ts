import { actividad } from "~~/server/dbModels";

// Devuelve agregados del log de actividad respetando los mismos filtros que el
// listado: serie temporal (por día o mes), conteo por usuario y por acción.
export default defineEventHandler(async (event) => {
  try {
    const q = getQuery(event);
    const granularidad = q.granularidad === "mes" ? "mes" : "dia";
    const formato = granularidad === "mes" ? "%Y-%m" : "%Y-%m-%d";

    const match: any = {};
    if (q.accion) match.accion = q.accion;
    if (q.entidad) match.entidad = q.entidad;
    if (q.usuario) {
      const r = { $regex: q.usuario as string, $options: "i" };
      match.$or = [{ usuarioNombre: r }, { usuarioCorreo: r }];
    }
    if (q.busqueda) match.entidadNombre = { $regex: q.busqueda as string, $options: "i" };
    if (q.desde || q.hasta) {
      match.fecha = {};
      if (q.desde) match.fecha.$gte = new Date(q.desde as string);
      if (q.hasta) {
        const h = new Date(q.hasta as string);
        h.setHours(23, 59, 59, 999);
        match.fecha.$lte = h;
      }
    }

    const fechaExpr = { $ifNull: ["$fecha", "$createdAt"] };

    const [res]: any = await actividad.aggregate([
      { $match: match },
      {
        $facet: {
          serie: [
            { $group: { _id: { $dateToString: { format: formato, date: fechaExpr } }, total: { $sum: 1 } } },
            { $sort: { _id: 1 } },
          ],
          porUsuario: [
            { $group: { _id: { nombre: "$usuarioNombre", correo: "$usuarioCorreo" }, total: { $sum: 1 } } },
            { $sort: { total: -1 } },
          ],
          porAccion: [{ $group: { _id: "$accion", total: { $sum: 1 } } }],
          total: [{ $count: "n" }],
        },
      },
    ]);

    const acciones: any = { crear: 0, editar: 0, eliminar: 0 };
    (res?.porAccion || []).forEach((a: any) => {
      if (a._id in acciones) acciones[a._id] = a.total;
    });

    return {
      success: true,
      granularidad,
      serie: (res?.serie || []).map((s: any) => ({ periodo: s._id, total: s.total })),
      porUsuario: (res?.porUsuario || []).map((u: any) => ({
        nombre: u._id?.nombre || "Desconocido",
        correo: u._id?.correo || "",
        total: u.total,
      })),
      porAccion: acciones,
      total: res?.total?.[0]?.n || 0,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { success: false, message: "Algo ha salido mal.", serie: [], porUsuario: [], porAccion: {}, total: 0 };
  }
});
