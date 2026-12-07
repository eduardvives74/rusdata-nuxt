import { rol } from "~~/server/dbModels";

interface IRequestBody {
  nombre: string;
  permisos: string[];
}

export default defineEventHandler(async (event) => {
  const { nombre, permisos } = await readBody<IRequestBody>(event);

  if (!nombre || !nombre.trim()) {
    return { error: true, code: "MISSING_NAME", message: "El nombre del tipo es obligatorio." };
  }
  await assertPuedeConcederPermisos(event, Array.isArray(permisos) ? permisos : [], nombre.trim());

  try {
    const existe = await rol.findOne({ nombre: nombre.trim() });
    if (existe) {
      return { error: true, code: "ROLE_EXISTS", message: "Ya existe un tipo con ese nombre." };
    }
    const nuevo: any = await rol.create({
      nombre: nombre.trim(),
      permisos: Array.isArray(permisos) ? permisos : [],
    });
    await registrarActividad(event, { accion: "crear", entidad: "rol", entidadId: nuevo._id, entidadNombre: nuevo.nombre });
    return { success: true, id: nuevo._id, nombre: nuevo.nombre };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { error: true, code: "ERROR", message: "Algo ha salido mal." };
  }
});
