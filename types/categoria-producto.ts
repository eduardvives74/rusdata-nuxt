type categoriaProducto = {
  _id?: String;
  nombre: String;
  slug: String;
  descripcion: String;
  miniatura: Object | String | null;
  categoriaPadre: Object | String | null;
  childrens?: Object[];
  url?: String;
  visible?: Boolean;
  createdAt?: String;
  updatedAt?: String;
}

type categoriaProductoQuery = {
  categorias: categoriaProducto[],
  pagina: Number | String
}

export type {categoriaProducto, categoriaProductoQuery}