import { configuracionTienda } from '../../../dbModels'
import { maskKey } from '../../../utils/facturacion-crypto'

export default defineEventHandler(async (event) => {
  try {
    const data: any = await configuracionTienda.findOne({ nombre: 'facturacion-electronica' })

    if (!data?.valores) {
      return { error: false, valores: null }
    }

    const { envMode, prod, dev } = data.valores

    // Return masked keys for display — never expose raw encrypted values to the client
    return {
      error: false,
      valores: {
        envMode,
        prod: {
          url: prod?.url ?? '',
          accessKey: prod?.accessKey ? maskKey(prod.accessKey) : '',
          secretKey: prod?.secretKey ? maskKey(prod.secretKey) : '',
          configured: !!(prod?.url && prod?.accessKey && prod?.secretKey),
        },
        dev: {
          url: dev?.url ?? '',
          accessKey: dev?.accessKey ? maskKey(dev.accessKey) : '',
          secretKey: dev?.secretKey ? maskKey(dev.secretKey) : '',
          configured: !!(dev?.url && dev?.accessKey && dev?.secretKey),
        },
      }
    }
  } catch (err) {
    event.res.statusCode = 500
    return { error: true, message: 'Error al obtener configuración', err }
  }
})
