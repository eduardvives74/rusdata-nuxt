import type { etiquetaProducto } from "./etiqueta-producto"
import type { categoriaProducto } from "./categoria-producto"

type producto = {
  _id?: String;
  nombre: String;
  slug: String;
  sku: String;
  sku_compatibilidad: String;
  precio_regular: Number;
  precio_oferta: Number;
  precioMinimo?: Number | null;
  descripcion_larga: String;
  descripcion_corta: String;
  que_incluye?: String;
  imagenPrincipal: String;
  galeriaImagenes: String[] | Object[];
  categorias: categoriaProducto[];
  etiquetas: etiquetaProducto[];
  gestionar_inventario: Boolean;
  informacion_producto: {
    fabricante: String;
    oficial: String;
    video: any;
    archivoVideo: any;
    fabricanteArchivo: Object[] | String[] | String | null;
    oficialArchivo: Object[] | String[] | String | null;
  };
  inventario: {
    estado_inventario: { title: String};
    cantidad_producto: Number;
    permitir_reservas: { title: String };
    umbral_pocos_productos: Number
  };
  envio: {
    peso: Number;
    dimensiones: {
      longitud: Number;
      anchura: Number;
      altura: Number
    }
  };
  ventas_dirigidas: Object[];
  ventas_cruzadas: Object[];
  productos_compatibles: Object[];
  atributos: Object[] | any;
  etiqueta_unica: {
    activa: Boolean;
    texto: String;
    color: String;
  };
  originalHP: Boolean;
  buscadorHP: Boolean;
  codigo_interno: String;
  caracteristicas: String;
  videos_producto: Object[] | String[] | String | null;
  suministros_producto: Object[] | String[] | String | null;
  createdAt?: String;
  updatedAt?: String;
  visible?: Boolean;
}

export type {producto}