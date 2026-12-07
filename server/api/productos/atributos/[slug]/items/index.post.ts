import { itemAtributoProducto as itemAtributoDB } from "~~/server/dbModels";
import { addNumberToEnd, slugConverter } from "~~/server/utils/functions";

interface IRequestBody {
  nombre: String;
  descripcion: String;
  miniatura: Object | null;
  atributoID: String;
}

export default defineEventHandler(async (event) => {
  const { nombre, descripcion, miniatura, atributoID } =
    await readBody<IRequestBody>(event);

  try {
    let slug = slugConverter(nombre);
    let checkItemAtributo: any = await itemAtributoDB.findOne({ slug });

    // Validar slugs duplicados
    while (checkItemAtributo !== null) {
      slug = addNumberToEnd(checkItemAtributo.slug);
      checkItemAtributo = await itemAtributoDB.findOne({ slug });
    }

    const insertedData: any = await itemAtributoDB.create({
      nombre,
      slug,
      descripcion,
      miniatura,
      atributoID,
    });

    await registrarActividad(event, { accion: "crear", entidad: "item-atributo", entidadId: insertedData._id, entidadNombre: insertedData.nombre });

    return {
      success: true,
      message: "Valor de atributo agregada correctamente",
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
