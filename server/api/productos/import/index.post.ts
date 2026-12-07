import {
  producto as productoDB,
  categoriaProducto as categoriaDB,
  etiquetaProducto as etiquetaDB,
  atributoProducto as atributoDB,
  itemAtributoProducto as itemAtributoDB,
} from "~~/server/dbModels";
import { addNumberToEnd, slugConverter } from "~~/server/utils/functions";
import Papa from "papaparse";

interface ImportResult {
  total: number;
  updated: number;
  created: number;
  failed: Array<{ id: string; error: string }>;
  avisos: string[];
}

export default defineEventHandler(async (event): Promise<ImportResult> => {
  try {
    const files = await readMultipartFormData(event);
    if (!files || !files[0]) {
      throw createError({
        statusCode: 400,
        message: "No file provided",
      });
    }

    const csvContent = new TextDecoder("utf-8").decode(files[0].data);

    // Parse CSV
    const { data: products } = Papa.parse<any>(csvContent, {
      header: true,
      skipEmptyLines: true,
    });

    const result: ImportResult = {
      total: products.length,
      updated: 0,
      created: 0,
      failed: [],
      avisos: [],
    };

    // Process each product
    for (const product of products) {
      try {
        const esNuevo = !(product._id && product._id.trim() !== "");

        // Slug antes que las imágenes: se usa para nombrar los archivos descargados
        let slug = (product.slug || "").trim();
        if (esNuevo && !slug) {
          slug = slugConverter(product.nombre);
          let checkSlug: any = await productoDB.findOne({ slug });
          // Validar slugs duplicados
          while (checkSlug !== null) {
            slug = addNumberToEnd(checkSlug.slug);
            checkSlug = await productoDB.findOne({ slug });
          }
        }

        // Código interno: CSV > el que ya tiene en BD > autogenerado
        let codigoInterno = (product.codigo_interno || "").trim();
        if (!codigoInterno && !esNuevo) {
          const existente: any = await productoDB.findById(product._id, { codigo_interno: 1 }).lean();
          codigoInterno = (existente?.codigo_interno || "").toString().trim();
        }
        if (!codigoInterno) codigoInterno = await generarCodigoInterno();

        // Principal primero, luego galería: si la principal falla, la siguiente toma su lugar
        const urls = [
          (product.imagenPrincipal_url || "").trim(),
          ...(product.galeriaImagenes || "").split("|").map((u: string) => u.trim()),
        ].filter(Boolean);
        const imagenes = await procesarImagenes(urls, slug || slugConverter(product.nombre || product.sku || "producto"), result.avisos);

        // Transform the flat CSV structure back to MongoDB document structure
        const transformedProduct = {
          nombre: product.nombre,
          slug,
          sku: product.sku,
          precio_regular: Number(product.precio_regular),
          precio_oferta: Number(product.precio_oferta),
          descripcion_larga: product.descripcion_larga,
          descripcion_corta: product.descripcion_corta,
          imagenPrincipal: imagenes[0] ?? { url: "", name: "" },
          galeriaImagenes: imagenes.slice(1),
          // Process categories - create if they don't exist
          categorias: product.categorias
            ? await processCategorias(product.categorias.split("|"))
            : [],
          // Process tags - create if they don't exist
          etiquetas: product.etiquetas
            ? await processEtiquetas(product.etiquetas.split("|"))
            : [],
          gestionar_inventario: product.gestionar_inventario === "true",
          informacion_producto: {
            fabricante: product.fabricante,
            oficial: product.oficial,
          },
          inventario: {
            estado_inventario: {
              title: product.estado_inventario,
            },
            cantidad_producto: Number(product.cantidad_producto),
            permitir_reservas: {
              title: product.permitir_reservas,
            },
            umbral_pocos_productos: Number(product.umbral_pocos_productos),
          },
          envio: {
            peso: Number(product.peso),
            dimensiones: {
              longitud: Number(product.longitud),
              anchura: Number(product.anchura),
              altura: Number(product.altura),
            },
          },
          // Process attributes - create if they don't exist
          atributos: await processAtributos(product.atributos),
          codigo_interno: codigoInterno,
          ventas_dirigidas: product.ventas_dirigidas
            ? product.ventas_dirigidas.split("|")
            : [],
          ventas_cruzadas: product.ventas_cruzadas
            ? product.ventas_cruzadas.split("|")
            : [],
          // ponytail: columna ausente en CSVs viejos → no pisar lo que ya tiene el producto
          ...(product.productos_compatibles !== undefined && {
            productos_compatibles: product.productos_compatibles
              .split("|").map((s: string) => s.trim()).filter(Boolean),
          }),
          videos_producto: product.videos_producto
            ? product.videos_producto.split("|")
            : [],
          suministros_producto: product.suministros_producto
            ? product.suministros_producto.split("|")
            : [],
        };

        if (!esNuevo) {
          // Update existing product
          await productoDB.findByIdAndUpdate(product._id, transformedProduct, {
            new: true,
            runValidators: true,
          });
          result.updated++;
        } else {
          await productoDB.create(transformedProduct);
          result.created++;
        }
      } catch (error) {
        result.failed.push({
          id: product._id || product.slug || "unknown",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return result;
  } catch (error) {
    console.error("Import error:", error);
    throw createError({
      statusCode: 500,
      message:
        error instanceof Error ? error.message : "Error importing products",
    });
  }
});

// Helper function to process categories - create if they don't exist
async function processCategorias(slugs: string[]) {
  if (!slugs.length) return [];

  const categorias = [];

  for (const slug of slugs) {
    if (!slug.trim()) continue;

    let categoria = await categoriaDB.findOne({ slug: slug.trim() });

    if (!categoria) {
      // Create new category with basic info
      categoria = await categoriaDB.create({
        nombre: slug
          .trim()
          .replace(/-/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        slug: slug.trim(),
        descripcion: `Categoría ${slug.trim()}`,
        miniatura: null,
        categoriaPadre: null,
      });
    }

    categorias.push(categoria);
  }

  return categorias;
}

// Helper function to process tags - create if they don't exist
async function processEtiquetas(slugs: string[]) {
  if (!slugs.length) return [];

  const etiquetas = [];

  for (const slug of slugs) {
    if (!slug.trim()) continue;

    let etiqueta = await etiquetaDB.findOne({ slug: slug.trim() });

    if (!etiqueta) {
      // Create new tag with basic info
      etiqueta = await etiquetaDB.create({
        nombre: slug
          .trim()
          .replace(/-/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        slug: slug.trim(),
        descripcion: `Etiqueta ${slug.trim()}`,
        miniatura: null,
      });
    }

    etiquetas.push(etiqueta);
  }

  return etiquetas;
}

// Helper function to process attributes - create if they don't exist
async function processAtributos(attrString: string) {
  if (!attrString) return [];

  const atributos = [];

  // Process attribute string format "slug:value1,value2|slug2:value3,value4"
  const attrMappings = attrString.split("|").reduce((acc, attr) => {
    const [slug, values] = attr.split(":");
    if (slug && values) {
      acc[slug.trim()] = values.split(",").map((v) => v.trim());
    }
    return acc;
  }, {} as Record<string, string[]>);

  for (const [attrSlug, itemValues] of Object.entries(attrMappings)) {
    if (!attrSlug) continue;

    // Find or create attribute
    let atributo : any = await atributoDB.findOne({ slug: attrSlug });

    if (!atributo) {
      atributo = await atributoDB.create({
        nombre: attrSlug
          .replace(/-/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        slug: attrSlug,
      });
    }

    // Process attribute items
    const items = [];
    for (const itemValue of itemValues) {
      if (!itemValue) continue;

      const itemSlug = itemValue.toLowerCase().replace(/\s+/g, "-");
      let item = await itemAtributoDB.findOne({
        slug: itemSlug,
        atributoID: atributo._id,
      });

      if (!item) {
        item = await itemAtributoDB.create({
          nombre: itemValue,
          slug: itemSlug,
          descripcion: `${itemValue} para ${atributo.nombre}`,
          miniatura: null,
          atributoID: atributo._id,
        });
      }

      items.push(item);
    }

    // Add attribute with its items to the result
    atributos.push({
      _id: atributo._id,
      nombre: atributo.nombre,
      slug: atributo.slug,
      items: items,
    });
  }

  return atributos;
}

// Helper function to get full category objects from slugs (legacy support)
async function getCategoriesBySlugs(slugs: string[]) {
  if (!slugs.length) return [];

  const existingProduct = await productoDB.findOne({
    "categorias.slug": { $in: slugs },
  });

  if (!existingProduct) return [];

  return existingProduct.categorias.filter((cat: any) =>
    slugs.includes(cat.slug)
  );
}

// Helper function to process attribute mapping from CSV (legacy support)
async function getAttributesByMapping(attrString: string) {
  if (!attrString) return [];

  const existingProduct = await productoDB.findOne({
    "atributos.slug": {
      $in: attrString.split("|").map((attr) => attr.split(":")[0]),
    },
  });

  if (!existingProduct) return [];

  // Process attribute string format "slug:value1,value2|slug2:value3,value4"
  const attrMappings = attrString.split("|").reduce((acc, attr) => {
    const [slug, values] = attr.split(":");
    acc[slug] = values.split(",");
    return acc;
  }, {} as Record<string, string[]>);

  return existingProduct.atributos
    .filter((attr: any) => attr.slug in attrMappings)
    .map((attr: any) => ({
      ...attr,
      items: attr.items.filter((item: any) =>
        attrMappings[attr.slug].includes(item.slug)
      ),
    }));
}
