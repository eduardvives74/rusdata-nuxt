import { users as userDB} from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  const userId = event?.context?.params?.id;
  try {
    
    const userData : any = await userDB.findOne({
      "_id": userId,
    }).select("-pswd");

    if (userData) {
      return {
        id: userData._id,
        correo: userData.correo,
        nombre: userData.nombre,
        apellido: userData.apellido,
        usuario: userData.usuario,
        tipo: userData.tipo,
        creadoEn: userData.creadoEn,
        actualizadoEn: userData.avatar,
      };
    } else {
      event.res.statusCode = 404;
      return {
        code: "USER_NOT_FOUND",
        message: `El usuario: ${userId} no existe.`,
      };
    }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
      err
    };
  }
});