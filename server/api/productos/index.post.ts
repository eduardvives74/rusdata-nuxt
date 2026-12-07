import { producto as productoDB } from "~~/server/dbModels";
import { addNumberToEnd, slugConverter } from "~~/server/utils/functions";

import type { etiquetaProducto } from "~~/types/etiqueta-producto";
import type { categoriaProducto } from "~~/types/categoria-producto";

interface IRequestBody {
  nombre: String;
  slug: String;
  sku: String;
  sku_compatibilidad: String;
  precio_regular: Number;
  precio_oferta: Number;
  precioMinimo: Number | null;
  descripcion_larga: String;
  descripcion_corta: String;
  que_incluye: String;
  imagenPrincipal: String;
  galeriaImagenes: String[] | Object[];
  categorias: categoriaProducto[];
  etiquetas: etiquetaProducto[];
  gestionar_inventario: Boolean;
  informacion_producto: Object;
  inventario: Object;
  envio: Object;
  ventas_dirigidas: Object[];
  ventas_cruzadas: Object[];
  productos_compatibles: Object[];
  atributos: Object[] | any;
  etiqueta_unica: Object;
  originalHP: Boolean;
  buscadorHP: Boolean;
  codigo_interno: String;
  caracteristicas: String;
  videos_producto: Object[] | String[] | String | null;
  suministros_producto: Object[] | String[] | String | null;
  visible: Boolean;
}

export default defineEventHandler(async (event) => {
  const {
    nombre,
    sku,
    sku_compatibilidad,
    precio_regular,
    precio_oferta,
    precioMinimo,
    descripcion_larga,
    descripcion_corta,
    que_incluye,
    imagenPrincipal,
    galeriaImagenes,
    categorias,
    etiquetas,
    gestionar_inventario,
    informacion_producto,
    inventario,
    envio,
    ventas_dirigidas,
    ventas_cruzadas,
    productos_compatibles,
    atributos,
    etiqueta_unica,
    originalHP,
    buscadorHP,
    codigo_interno,
    caracteristicas,
    videos_producto,
    suministros_producto,
    visible,
  } = await readBody<IRequestBody>(event);

  try {
    let slug = slugConverter(nombre);
    let checkCategoria: any = await productoDB.findOne({ slug });

    // Validar slugs duplicados
    while (checkCategoria !== null) {
      slug = addNumberToEnd(checkCategoria.slug);
      checkCategoria = await productoDB.findOne({ slug });
    }

    // Validar codigo interno duplicado
    const codigoInterno =
      codigo_interno && !(await productoDB.exists({ codigo_interno }))
        ? codigo_interno
        : await generarCodigoInterno();

    const insertedData: any = await productoDB.create({
      nombre,
      slug,
      sku,
      sku_compatibilidad,
      precio_regular,
      precio_oferta,
      precioMinimo,
      descripcion_larga,
      descripcion_corta,
      que_incluye,
      imagenPrincipal,
      galeriaImagenes,
      categorias,
      etiquetas,
      gestionar_inventario,
      informacion_producto,
      inventario,
      envio,
      ventas_dirigidas,
      ventas_cruzadas,
      productos_compatibles,
      atributos,
      etiqueta_unica,
      originalHP,
      buscadorHP,
      codigo_interno: codigoInterno,
      caracteristicas,
      videos_producto,
      suministros_producto,
      visible
    });

    await registrarActividad(event, { accion: "crear", entidad: "producto", entidadId: insertedData._id, entidadNombre: insertedData.nombre });

    return {
      success: true,
      message: "Producto agregado correctamente",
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
