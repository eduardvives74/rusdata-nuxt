import { valoracion } from "~~/server/dbModels";

// Feed de valoraciones de producto para Google Merchant Center
// (Product Reviews Feed, esquema XML 2.4). Registrar en Merchant Center:
// Crecimiento > Valoraciones de productos > feed programado con esta URL.
// Google empareja cada reseña con la oferta por SKU/MPN + marca.

const esc = (s: any) =>
  String(s ?? "").replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" } as any)[c]);

const marcaDe = (p: any) => p?.atributos?.find((a: any) => a.slug === "marca")?.items?.[0]?.nombre || "Rusdata";

export default defineEventHandler(async (event) => {
  const SITE = useRuntimeConfig(event).public.siteUrl;
  const valoraciones: any[] = await valoracion
    .find({ aprobada: true })
    .populate("producto", "nombre slug sku codigo_interno atributos visible")
    .sort({ createdAt: -1 })
    .lean();

  const reviews = valoraciones
    .filter((v) => v.producto?.slug)
    .map((v) => {
      const p = v.producto;
      const url = `${SITE}/producto/${p.slug}`;
      return `    <review>
      <review_id>${v._id}</review_id>
      <reviewer><name>${esc(v.nombre)}</name></reviewer>
      <review_timestamp>${new Date(v.createdAt).toISOString()}</review_timestamp>${v.titulo ? `\n      <title>${esc(v.titulo)}</title>` : ""}
      <content>${esc(v.comentario)}</content>
      <review_url type="group">${esc(url)}</review_url>
      <ratings><overall min="1" max="5">${v.calificacion}</overall></ratings>
      <products>
        <product>
          <product_ids>${p.codigo_interno ? `\n            <mpns><mpn>${esc(p.codigo_interno)}</mpn></mpns>` : ""}${p.sku ? `\n            <skus><sku>${esc(p.sku)}</sku></skus>` : ""}
            <brands><brand>${esc(marcaDe(p))}</brand></brands>
          </product_ids>
          <product_name>${esc(p.nombre)}</product_name>
          <product_url>${esc(url)}</product_url>
        </product>
      </products>
      <is_spam>false</is_spam>
      <collection_method>unsolicited</collection_method>
    </review>`;
    })
    .join("\n");

  setHeader(event, "Content-Type", "application/xml; charset=utf-8");
  setHeader(event, "Cache-Control", "public, max-age=3600");

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:vc="http://www.w3.org/2007/XMLSchema-versioning" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.google.com/shopping/reviews/schema/product/2.4/product_reviews.xsd">
  <version>2.4</version>
  <publisher>
    <name>Rusdata</name>
    <favicon>${SITE}/rusdata-icon.svg</favicon>
  </publisher>
  <reviews>
${reviews}
  </reviews>
</feed>`;
});
