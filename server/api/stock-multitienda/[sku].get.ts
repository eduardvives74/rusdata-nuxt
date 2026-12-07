import { producto as productoDB, tiendaExterna as tiendaExternaDB } from '~~/server/dbModels'

export default defineEventHandler(async (event) => {
  try {
    const sku = decodeURIComponent(event.context.params?.sku ?? '').trim()

    // Búsqueda exacta primero, luego case-insensitive con trim
    let productoLocal: any = await productoDB.findOne({ sku }).select(
      'nombre sku gestionar_inventario inventario'
    )

    if (!productoLocal) {
      const escaped = sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      productoLocal = await productoDB.findOne({
        sku: { $regex: new RegExp(`^\\s*${escaped}\\s*$`, 'i') }
      }).select('nombre sku gestionar_inventario inventario')
    }


    let stockLocal: any = { nombre: 'Esta tienda', sku, encontrado: false }

    if (productoLocal) {
      stockLocal.encontrado = true
      stockLocal.nombre_producto = productoLocal.nombre
      stockLocal.gestionar_inventario = productoLocal.gestionar_inventario

      if (productoLocal.gestionar_inventario) {
        stockLocal.cantidad = productoLocal.inventario?.cantidad_producto ?? 0
        stockLocal.umbral = productoLocal.inventario?.umbral_pocos_productos ?? 0
        if (stockLocal.cantidad <= 0) {
          stockLocal.estado = 'Agotado'
          stockLocal.variant = 'danger'
        } else if (stockLocal.cantidad <= stockLocal.umbral) {
          stockLocal.estado = 'Poco stock'
          stockLocal.variant = 'warning'
        } else {
          stockLocal.estado = 'Hay Existencia'
          stockLocal.variant = 'success'
        }
      } else {
        stockLocal.estado = productoLocal.inventario?.estado_inventario?.title ?? 'Desconocido'
        stockLocal.cantidad = null
        stockLocal.variant =
          stockLocal.estado === 'Hay Existencia'
            ? 'success'
            : stockLocal.estado === 'Agotado'
            ? 'danger'
            : 'warning'
      }
    }

    // Tiendas externas activas
    const tiendas: any[] = await tiendaExternaDB.find({ activo: true })

    const stockExterno = await Promise.allSettled(
      tiendas.map(async (tienda) => {
        try {
          const url = `${tienda.endpoint}/${encodeURIComponent(sku)}`
          const res: any = await $fetch(url, { timeout: 5000 })

          let resultado: any = {
            tienda_id: tienda._id,
            nombre: tienda.nombre,
            encontrado: res?.success === true,
          }

          if (res?.success && res?.stock) {
            const nombreTienda = resultado.nombre
            resultado = { ...resultado, ...res.stock, nombre: nombreTienda }
            if (resultado.cantidad !== null && resultado.cantidad !== undefined) {
              if (resultado.cantidad <= 0) {
                resultado.variant = 'danger'
              } else if (resultado.umbral && resultado.cantidad <= resultado.umbral) {
                resultado.variant = 'warning'
              } else {
                resultado.variant = 'success'
              }
            } else {
              resultado.variant =
                resultado.estado === 'Hay Existencia'
                  ? 'success'
                  : resultado.estado === 'Agotado'
                  ? 'danger'
                  : 'warning'
            }
          }

          return resultado
        } catch {
          return {
            tienda_id: tienda._id,
            nombre: tienda.nombre,
            encontrado: false,
            estado: 'Sin respuesta',
            variant: 'danger',
          }
        }
      })
    )

    const resultadosExternos = stockExterno.map((r) =>
      r.status === 'fulfilled' ? r.value : { encontrado: false, estado: 'Error', variant: 'danger' }
    )

    return {
      success: true,
      sku,
      local: stockLocal,
      externo: resultadosExternos,
    }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500
    return { success: false, message: 'Error al obtener stock multitienda.', error: err }
  }
})
