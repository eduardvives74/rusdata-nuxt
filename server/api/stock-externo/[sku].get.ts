import { producto as productoDB } from '~~/server/dbModels'

export default defineEventHandler(async (event) => {
  try {
    const sku = event.context.params?.sku

    const producto: any = await productoDB.findOne({ sku }).select(
      'nombre sku gestionar_inventario inventario'
    )

    if (!producto) {
      event.res.statusCode = 404
      return { success: false, message: 'Producto no encontrado.' }
    }

    let stockInfo: any = {
      sku: producto.sku,
      nombre_producto: producto.nombre,
      gestionar_inventario: producto.gestionar_inventario,
    }

    if (producto.gestionar_inventario) {
      stockInfo.cantidad = producto.inventario?.cantidad_producto ?? 0
      stockInfo.umbral = producto.inventario?.umbral_pocos_productos ?? 0
      if (stockInfo.cantidad <= 0) {
        stockInfo.estado = 'Agotado'
      } else if (stockInfo.cantidad <= stockInfo.umbral) {
        stockInfo.estado = 'Poco stock'
      } else {
        stockInfo.estado = 'Hay Existencia'
      }
    } else {
      stockInfo.estado = producto.inventario?.estado_inventario?.title ?? 'Desconocido'
      stockInfo.cantidad = null
    }

    return { success: true, stock: stockInfo }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500
    return { success: false, message: 'Error al obtener stock.', error: err }
  }
})
