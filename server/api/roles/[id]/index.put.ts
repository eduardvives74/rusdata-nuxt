import { rol } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
  permisos: string[];
}

export default defineEventHandler(async (event) => {
  const id = event.context.params?.id;
  const { nombre, permisos } = await readBody<IRequestBody>(event);

  if (!nombre || !nombre.trim()) {
    return { error: true, code: "MISSING_NAME", message: "El nombre del tipo es obligatorio." };
  }
  // Ni conceder permisos propios de los que carece, ni tocar un tipo con más permisos.
  const actual: any = await rol.findById(id).lean();
  if (actual) await assertPuedeConcederPermisos(event, actual.permisos || [], actual.nombre);
  await assertPuedeConcederPermisos(event, Array.isArray(permisos) ? permisos : [], nombre.trim());

  try {
    const duplicado = await rol.findOne({ nombre: nombre.trim(), _id: { $ne: id } });
    if (duplicado) {
      return { error: true, code: "ROLE_EXISTS", message: "Ya existe otro tipo con ese nombre." };
    }
    const actualizado: any = await rol.findByIdAndUpdate(
      id,
      { nombre: nombre.trim(), permisos: Array.isArray(permisos) ? permisos : [] },
      { new: true, runValidators: true }
    );
    if (!actualizado) return { error: true, message: "Tipo no encontrado." };
    await registrarActividad(event, { accion: "editar", entidad: "rol", entidadId: actualizado._id, entidadNombre: actualizado.nombre });
    return { success: true, message: "Tipo actualizado correctamente.", id: actualizado._id };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, code: "ERROR", message: "Algo ha salido mal." };
  }
});
