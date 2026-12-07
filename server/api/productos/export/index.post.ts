import { producto as productoDB } from "~~/server/dbModels";
import { productosACsv } from "~~/server/utils/productoCsv";

interface IRequestBody {
  categorias?: string[];
  atributos?: string[];
}

// CSV en memoria: antes escribía un archivo temporal en appConfig.dir (cwd del build),
// que en producción no existe / no es escribible y provocaba el 500.
export default defineEventHandler(async (event) => {
  try {
    const { categorias, atributos } = await readBody<IRequestBody>(event);

    const query: any = {};

    if (categorias && categorias.length > 0) {
      query['categorias.slug'] = { $in: categorias };
    }

    if (atributos && atributos.length > 0) {
      query['atributos.items.slug'] = { $in: atributos };
    }

    const products = await productoDB.find(query).lean();

    const csv = productosACsv(products as any[]);
    const timestamp = new Date().getTime();

    setHeaders(event, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="productos-${timestamp}.csv"`,
    });

    return csv;
  } catch (error) {
    console.error('Error exporting products:', error);
    throw createError({
      statusCode: 500,
      message: 'Error exportando productos'
    });
  }
});
