import { pageBuilder } from "~~/server/dbModels";

interface IRequestBody {
  name: string;
  slug: string;
  blocks?: any[];
  status?: 'draft' | 'published';
}

export default defineEventHandler(async (event) => {
  const { name, slug, blocks, status } = await readBody<IRequestBody>(event);

  if (!name || !slug) {
    return {
      error: true,
      message: "Por favor ingrese el nombre y slug de la página.",
    };
  }

  try {
    const pageSearch: any = await pageBuilder.findOne({ slug });

    if (pageSearch) {
      return {
        error: true,
        message: "Ya existe una página con ese slug.",
      };
    }

    const data: any = await pageBuilder.create({
      name,
      slug,
      blocks: blocks || [],
      status: status || 'draft',
    });

    await registrarActividad(event, { accion: "crear", entidad: "pagina", entidadId: data?._id, entidadNombre: data?.name || name });

    return {
      error: false,
      message: "Se ha creado la página correctamente.",
      data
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