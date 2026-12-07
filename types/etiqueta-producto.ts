type etiquetaProducto = {
  _id?: String;
  nombre: String;
  slug: String;
  descripcion: String;
  miniatura: Object | String | null;
  childrens?: Object[];
  createdAt?: String;
  updatedAt?: String;
}

type etiquetaProductoQuery = {
  categorias: etiquetaProducto[],
  pagina: Number | String
}

export type {etiquetaProducto, etiquetaProductoQuery}