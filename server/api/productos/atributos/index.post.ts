import { atributoProducto as atributoDB } from "~~/server/dbModels";
import { addNumberToEnd, slugConverter } from "~~/server/utils/functions";

interface IRequestBody {
  nombre: String;
}

export default defineEventHandler(async (event) => {
  const { nombre } = await readBody<IRequestBody>(
    event
  );

  try {
    let slug = slugConverter(nombre);
    let checkAtributo: any = await atributoDB.findOne({ slug });

    // Validar slugs duplicados
    while (checkAtributo !== null) {
      slug = addNumberToEnd(checkAtributo.slug);
      checkAtributo = await atributoDB.findOne({ slug });
    }

    const insertedData: any = await atributoDB.create({
      nombre,
      slug
    });

    await registrarActividad(event, { accion: "crear", entidad: "atributo", entidadId: insertedData._id, entidadNombre: insertedData.nombre });

    return {
      success: true,
      message: "Atributo agregado correctamente",
      id: insertedData._id,
      nombre: insertedData.nombre,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
