import { etiquetaProducto as etiquetaDB } from "~~/server/dbModels";
import { addNumberToEnd, slugConverter } from "~~/server/utils/functions";

interface IRequestBody {
  nombre: String;
  descripcion: String;
  miniatura: Object | null;
}

export default defineEventHandler(async (event) => {
  const { nombre, descripcion, miniatura } = await readBody<IRequestBody>(
    event
  );

  try {
    let slug = slugConverter(nombre);
    let checkCategoria: any = await etiquetaDB.findOne({ slug });

    // Validar slugs duplicados
    while (checkCategoria !== null) {
      slug = addNumberToEnd(checkCategoria.slug);
      checkCategoria = await etiquetaDB.findOne({ slug });
    }

    const insertedData: any = await etiquetaDB.create({
      nombre,
      slug,
      descripcion,
      miniatura,
    });

    await registrarActividad(event, { accion: "crear", entidad: "etiqueta", entidadId: insertedData._id, entidadNombre: insertedData.nombre });

    return {
      success: true,
      message: "Etiqueta agregada correctamente",
      id: insertedData._id,
      nombre: insertedData.nombre,
      etiqueta: {
        nombre : insertedData.nombre,
        slug : insertedData.slug,
        descripcion : insertedData.descripcion,
        miniatura : insertedData.miniatura,
        _id : insertedData._id
      }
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
