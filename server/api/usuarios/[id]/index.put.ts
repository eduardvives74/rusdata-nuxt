import { users } from "~~/server/dbModels";

interface IRequestBody {
  correo?: String,
  pswd?: String,
  confirmPswd?: String,
  nombre?: String,
  apellido?: String,
  usuario?: String,
  tipo?: String,
  empresa?: String,
  direccion?: Object,
  telefono?: String,
  avatar?: Object
}

export default defineEventHandler(async (event) => {
  
  const userId = getRouterParam(event, 'id');
  const updateData = await readBody<IRequestBody>(event);

  // Validar que se proporcione un ID
  if (!userId) {
    event.res.statusCode = 400;
    return {
      error: true,
      code: "MISSING_ID",
      message: "ID de usuario requerido.",
    };
  }

  try {
    // Verificar si el usuario existe
    const existingUser = await users.findById(userId);
    if (!existingUser) {
      event.res.statusCode = 404;
      return {
        error: true,
        code: "USER_NOT_FOUND",
        message: "Usuario no encontrado.",
      };
    }

    // Anti-escalada: no tocar usuarios con más permisos (p. ej. SU) ni asignar tipos superiores.
    await assertPuedeGestionarTipo(event, existingUser.tipo);
    if (updateData.tipo !== undefined && updateData.tipo !== existingUser.tipo) {
      await assertPuedeAsignarTipo(event, updateData.tipo);
    }

    // Si se está actualizando el correo, verificar que no exista otro usuario con ese correo
    if (updateData.correo && updateData.correo !== existingUser.correo) {
      const emailExists = await users.findOne({
        correo: updateData.correo,
        _id: { $ne: userId } // Excluir el usuario actual
      });
      
      if (emailExists) {
        return {
          error: true,
          code: "EMAIL_EXISTS",
          message: "El correo ya está en uso por otro usuario.",
        };
      }
    }

    // Validar contraseña si se está actualizando
    if (updateData.pswd) {
      if (!updateData.confirmPswd) {
        return {
          error: true,
          code: "MISSING_PASSWORD_CONFIRMATION",
          message: "Confirmación de contraseña requerida.",
        };
      }

      if (updateData.pswd !== updateData.confirmPswd) {
        return {
          error: true,
          code: "PASSWORD_MISMATCH",
          message: "Las contraseñas no coinciden.",
        };
      }
    }

    // Preparar datos para actualizar (excluir confirmPswd)
    const { confirmPswd, ...dataToUpdate } = updateData;

    // Actualizar usuario con fecha de actualización automática
    const updatedUserData = await users.findByIdAndUpdate(
      userId,
      {
        ...dataToUpdate,
        actualizadoEn: new Date()
      },
      { 
        new: true, // Retornar el documento actualizado
        runValidators: true // Ejecutar validaciones del schema
      }
    );

    await registrarActividad(event, { accion: "editar", entidad: "usuario", entidadId: updatedUserData._id, entidadNombre: `${updatedUserData.nombre} ${updatedUserData.apellido || ""}`.trim() });

    return {
      success: true,
      message: "Usuario actualizado correctamente.",
      data: {
        id: updatedUserData._id,
        nombre: updatedUserData.nombre,
        apellido: updatedUserData.apellido,
        correo: updatedUserData.correo,
        usuario: updatedUserData.usuario,
        tipo: updatedUserData.tipo,
        empresa: updatedUserData.empresa,
        direccion: updatedUserData.direccion,
        telefono: updatedUserData.telefono,
        avatar: updatedUserData.avatar,
        actualizadoEn: updatedUserData.actualizadoEn
      }
    };

  } catch (err: any) {
    if (err?.statusCode) throw err;
    console.error('Error al actualizar usuario:', err);
    event.res.statusCode = 500;
    return {
      error: true,
      code: "UPDATE_ERROR",
      message: "Error interno del servidor al actualizar el usuario.",
    };
  }
});