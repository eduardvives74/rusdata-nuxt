import mongoose from "mongoose";

const schema : any = new mongoose.Schema(
  {
    atributos: Array<Object>,
    buscadorHP: Boolean,
    categorias: Array<Object>,
    caracteristicas: String,
    codigo_interno: String,
    descripcion_corta: String,
    descripcion_larga: String,
    etiqueta_unica: Object,
    etiquetas: Array<Object>,
    envio: Object,
    galeriaImagenes: Array<String> || Array<Object>,
    gestionar_inventario: Boolean,
    imagenPrincipal: Object || String,
    informacion_producto: Object,
    inventario: Object,
    nombre: String,
    originalHP: Boolean,
    precio_oferta: Number,
    precio_regular: Number,
    precioMinimo: Number, // solo panel admin, nunca exponer en endpoints públicos
    productos_compatibles: Array<Object>,
    que_incluye: String,
    sku: String,
    sku_compatibilidad: String,
    slug: String,
    suministros_producto: Array<Object> || Array<String> || String || null,
    ventas_cruzadas: Array<Object>,
    ventas_dirigidas: Array<Object>,
    videos_producto: Array<Object> || Array<String> || String || null,
    visible: Boolean
},
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("Producto", schema, "producto");

