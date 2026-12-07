import { users } from "~~/server/dbModels";

interface IRequestBody {
  correo: String,
  pswd: String,
  nombre: String,
  apellido: String,
  usuario: String,
  tipo: String,
}

export default defineEventHandler(async (event) => {
  
  const { correo, pswd, nombre, apellido, usuario, tipo } = await readBody<IRequestBody>(event);
  await assertPuedeAsignarTipo(event, tipo);

  try {
    const userData = await users.findOne({
      correo,
    });
    if (userData) {
      return {
        error: true,
        code: "USER_EXISTS",
        message: "El correo / usuario ya existe.",
      };
    } else {
      const newUserData : any= await users.create({
        correo,
        pswd,
        nombre,
        apellido,
        usuario,
        tipo,
        empresa: '',
        direccion: null,
        telefono: '',
        avatar: null
      });

      await registrarActividad(event, { accion: "crear", entidad: "usuario", entidadId: newUserData._id, entidadNombre: `${newUserData.nombre} ${newUserData.apellido || ""}`.trim() });

      return {
        id: newUserData._id,
        nombre: newUserData.nombre,
      };
    }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Something wrong.",
    };
  }
});