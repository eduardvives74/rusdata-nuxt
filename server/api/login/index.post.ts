import { users } from "../../dbModels";

import bcrypt from 'bcrypt';

interface IRequestBody {
  correo: string;
  pswd: string;
  remember: boolean
}
export default defineEventHandler(async (event) => {

  const { correo, pswd, remember } = await readBody<IRequestBody>(event);

  if (!correo) {
    return {
      error: true,
      message: "Por favor ingrese su correo.",
    };
  }

  if (!pswd) {
    return {
      error: true,
      message: "Por favor ingrese su contraseña.",
    };
  }
  try {
    const userData : any = await users.findOne({
      correo: correo.toLowerCase(),
    });

    if (userData) {
      const isPasswordValid = await bcrypt.compare(pswd, userData.pswd);
      if (isPasswordValid) {
        const { pswd: _, ...usuario } = userData.toObject();
        const usuarioConPermisos = {
          ...usuario,
          permisos: await resolverPermisos(userData.tipo),
        };
        const session = await useSession(event, sessionConfig(remember ? 30 * 24 * 60 * 60 : undefined));
        await session.update({ userId: String(userData._id) });
        return {
          error: false,
          usuario: usuarioConPermisos,
          remember
        };
      } else {

        return {
          error: true,
          message: "La combinación de usaurio y contraseña ingresada no existe.",
        };
      }
    } else {
      return {
        error: true,
        message: "La combinación de usaurio y contraseña ingresada no existe.",
      };
    }
  } catch (err) {
    
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
      err
    };
  }
});