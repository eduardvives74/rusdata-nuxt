import { actividad } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  try {
    const q = getQuery(event);
    const pagina = parseInt(q.pagina as string) || 1;
    const porPagina = parseInt(q.porPagina as string) || 20;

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

    const total = await actividad.countDocuments(match);
    const actividades = await actividad
      .find(match)
      .sort({ fecha: -1 })
      .skip((pagina - 1) * porPagina)
      .limit(porPagina)
      .lean();

    return {
      success: true,
      actividades,
      total,
      totalPages: Math.ceil(total / porPagina) || 1,
      pagina,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { success: false, message: "Algo ha salido mal.", actividades: [], totalPages: 1 };
  }
});
