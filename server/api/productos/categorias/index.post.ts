import { categoriaProducto as categoriaDB } from "~~/server/dbModels";
import { addNumberToEnd, slugConverter } from "~~/server/utils/functions";

interface IRequestBody {
  nombre: String;
  descripcion: String;
  miniatura: Object | null;
  categoriaPadre: Object | null;
}

export default defineEventHandler(async (event) => {
  const { nombre, descripcion, miniatura, categoriaPadre } =
    await readBody<IRequestBody>(event);

  try {
    let slug = slugConverter(nombre)
    let checkCategoria: any = await categoriaDB.findOne({ slug });

    // Validar slugs duplicados
    while (checkCategoria !== null ) {
      slug = addNumberToEnd(checkCategoria.slug);
      checkCategoria = await categoriaDB.findOne({ slug });
    }

      const insertedData: any = await categoriaDB.create({
        nombre,
        slug,
        descripcion,
        miniatura,
        categoriaPadre
      });

      await registrarActividad(event, { accion: "crear", entidad: "categoria", entidadId: insertedData._id, entidadNombre: insertedData.nombre });

      return {
        success: true,
        message: 'Categoria agregada correctamente',
        id: insertedData._id,
        nombre: insertedData.nombre,
      };
  
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
