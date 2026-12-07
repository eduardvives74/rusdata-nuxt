import { actividad } from "~~/server/dbModels";

interface DatosActividad {
  accion: "crear" | "editar" | "eliminar";
  entidad: string; // producto | categoria | etiqueta | atributo | usuario | rol
  entidadId?: any;
  entidadNombre?: string;
}

// Registra una acción en el log de auditoría. El usuario que la realiza sale de
// la sesión del servidor (nunca de la cookie `authData`, que es falsificable).
// Nunca lanza: un fallo de logging jamás debe romper la operación principal.
export async function registrarActividad(event: any, datos: DatosActividad) {
  try {
    let usuario = { id: null as any, nombre: "Desconocido", correo: "" };
    const u: any = await getSessionUser(event);
    if (u) {
      const nombreCompleto = `${u?.nombre || ""} ${u?.apellido || ""}`.trim();
      usuario = {
        id: u?._id || u?.id || null,
        nombre: nombreCompleto || u?.usuario || u?.correo || "Desconocido",
        correo: u?.correo || "",
      };
    }

    await actividad.create({
      usuarioId: usuario.id,
      usuarioNombre: usuario.nombre,
      usuarioCorreo: usuario.correo,
      accion: datos.accion,
      entidad: datos.entidad,
      entidadId: datos.entidadId ?? null,
      entidadNombre: datos.entidadNombre ?? "",
      fecha: new Date(),
    });
  } catch (e) {
    console.error("registrarActividad error", e);
  }
}
