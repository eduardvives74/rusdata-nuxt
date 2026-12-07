import { categoriaProducto as categoriaDB } from "~~/server/dbModels";
import type { categoriaProducto as categoriaType } from "~/types/categoria-producto";


async function obtenerCategoriasHijo(padre : categoriaType, panel: boolean) : Promise<categoriaType[]> {
  let hijos : categoriaType[] = []

  const findQuery: any = { 
    $or: [
      {'categoriaPadre._id': padre._id?.toString()},
      {'categoriaPadre._id': padre._id},
    ]
  };

  if (!panel) {
    findQuery.$and = [
      { $or: [{ visible: true }, { visible: { $exists: false } }] }
    ];
  }

  const consulta : any = await categoriaDB.find(findQuery).sort({ nombre: 1 })

  for (const categoria of consulta) {
    const subHijos = await obtenerCategoriasHijo(categoria, panel)
    hijos.push({ 
      _id: categoria._id,
      nombre: categoria.nombre,
      slug: categoria.slug,
      descripcion: categoria.descripcion,
      miniatura: categoria.miniatura,
      categoriaPadre: categoria.categoriaPadre,
      visible: categoria.visible,
      childrens: subHijos,
      url: `/categoria/${categoria.slug}`
    })
  }

  return hijos
}

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const panel: any = query.panel ? query.panel : false;

    const findQuery: any = {
      $or: [
        { categoriaPadre: null },
        { categoriaPadre: undefined },
        { categoriaPadre: '' },
        { categoriaPadre: [] },
      ],
    };

    if (!panel) {
      findQuery.$and = [
        { $or: [{ visible: true }, { visible: { $exists: false } }] }
      ];
    }

    const categoriasQuery: any = await categoriaDB.find(findQuery).sort({ nombre : 1 });

    if (categoriasQuery !== null) {

      let categoriasRetornar : categoriaType[] = []

      for (const categoria of categoriasQuery) {
        const categoriasHijo = await obtenerCategoriasHijo(categoria, panel)
        categoriasRetornar.push({ 
          _id: categoria._id,
          nombre: categoria.nombre,
          slug: categoria.slug,
          descripcion: categoria.descripcion,
          miniatura: categoria.miniatura,
          categoriaPadre: categoria.categoriaPadre,
          visible: categoria.visible,
          childrens: categoriasHijo,
          url: `/categoria/${categoria.slug}`
        })
      }

      return categoriasRetornar

    } else {
      return {
        success: false,
        message: "No hay Categorias registradas.",
      };
    }
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});