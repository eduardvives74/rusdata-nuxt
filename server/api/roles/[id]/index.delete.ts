import { rol, users } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  const id = event.context.params?.id;
  const actual: any = await rol.findById(id).lean();
  if (actual) await assertPuedeConcederPermisos(event, actual.permisos || [], actual.nombre);
  try {
    const data: any = await rol.findById(id);
    if (!data) return { success: false, message: "Tipo no encontrado." };

    // ponytail: bloquear borrado si hay usuarios usando el tipo, para no dejarlos sin permisos
    const enUso = await users.countDocuments({ tipo: data.nombre });
    if (enUso > 0) {
      return { success: false, message: `No se puede borrar: ${enUso} usuario(s) usan este tipo.` };
    }

    await rol.findByIdAndDelete(id);
    await registrarActividad(event, { accion: "eliminar", entidad: "rol", entidadId: id, entidadNombre: data.nombre });
    return { success: true, message: "Tipo eliminado correctamente." };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { success: false, message: "Algo ha salido mal." };
  }
});
