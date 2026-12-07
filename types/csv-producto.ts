export interface Product {
  _id: string
  nombre: string
  slug: string
  sku: string
  precio_regular: number
  precio_oferta: number
  descripcion_larga: string
  descripcion_corta: string
  imagenPrincipal: {
    url: string
    name: string
  }
  galeriaImagenes: Array<{
    url: string
    name: string
  }>
  categorias: Array<{
    _id: string
    nombre: string
    slug: string
    descripcion: string
    miniatura: string
    categoriaPadre: any
    createdAt: string
    updatedAt: string
  }>
  etiquetas: string[]
  gestionar_inventario: boolean
  informacion_producto: {
    fabricante: string
    oficial: string
  }
  inventario: {
    estado_inventario: {
      title: string
    }
    cantidad_producto: number
    permitir_reservas: {
      title: string
    }
    umbral_pocos_productos: number
  }
  envio: {
    peso: number
    dimensiones: {
      longitud: number
      anchura: number
      altura: number
    }
  }
  ventas_dirigidas: any[]
  ventas_cruzadas: any[]
  atributos: Array<{
    _id: string
    nombre: string
    slug: string
    items: Array<{
      _id: string
      nombre: string
      slug: string
    }>
  }>
  codigo_interno: string
  videos_producto: any[]
  suministros_producto: any[]
  createdAt: string
  updatedAt: string
}

export default Product 