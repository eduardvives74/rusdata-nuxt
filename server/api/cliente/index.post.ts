import { cliente } from "~~/server/dbModels";

interface IRequestBody {
  tipoDocumento: String;
  documento: String;
  nombre: String;
  contacto: String;
  direccion: String;
  referencia: String;
  correo: String;
  telefono: String;
}

export default defineEventHandler(async (event) => {
  const {
    tipoDocumento,
    documento,
    nombre,
    contacto,
    direccion,
    referencia,
    correo,
    telefono,
  } = await readBody<IRequestBody>(event);

  if (documento === '') {
    return {
      error: true,
      message: "Por favor ingrese el numero de documento.",
    };
  }

  try {
    const clienteSeach: any = await cliente.findOne({
      documento
    });

    if (clienteSeach) {
      const data: any = await cliente.findOneAndUpdate(
        { documento },
        {
          tipoDocumento,
          documento,
          nombre,
          contacto,
          direccion,
          referencia,
          correo,
          telefono,
        }
      );
    } else {
      const data: any = await cliente.create({
        tipoDocumento,
        documento,
        nombre,
        contacto,
        direccion,
        referencia,
        correo,
        telefono,
      });
    }
    return {
      error: false,
      message: "Se ha actualizado al cliente correctamente.",
    };
  } catch (err) {
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
      err,
    };
  }
});
