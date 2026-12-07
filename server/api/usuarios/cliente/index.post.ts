import { users } from "~~/server/dbModels";

interface IRequestBody {
  correo: String,
  pswd: String,
  nombre: String,
  apellido: String,
  usuario: String,
}

export default defineEventHandler(async (event) => {
  
  // Registro público: solo correo/pswd del body; `tipo` se fija abajo a 'cliente'.
  const { correo, pswd } = await readBody<IRequestBody>(event);
  if (typeof correo !== "string" || typeof pswd !== "string" || !correo || !pswd) {
    throw createError({ statusCode: 400, statusMessage: "Correo y contraseña requeridos" });
  }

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
        nombre: '',
        apellido: '',
        usuario: '',
        tipo: 'cliente',
        empresa: '',
        direccion: null,
        telefono: '',
        avatar: null
      });

      return {
        error: false,
        message: 'Usuario creado con Éxito',
        id: newUserData._id,
        nombre: newUserData.correo,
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