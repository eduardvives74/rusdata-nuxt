import { configuracionTienda } from '../../../dbModels'
import { encrypt } from '../../../utils/facturacion-crypto'

interface IRequestBody {
  envMode: string
  prod: { url: string; accessKey: string; secretKey: string }
  dev: { url: string; accessKey: string; secretKey: string }
}

export default defineEventHandler(async (event) => {
  try {
    const { envMode, prod, dev } = await readBody<IRequestBody>(event)

    if (!envMode || !prod || !dev) {
      event.res.statusCode = 400
      return { error: true, message: 'Datos incompletos' }
    }

    const existing: any = await configuracionTienda.findOne({ nombre: 'facturacion-electronica' })
    const existingProd = existing?.valores?.prod ?? {}
    const existingDev = existing?.valores?.dev ?? {}

    // Only re-encrypt if a new (plain) value was provided.
    // If the field arrives as a masked value (starts with 4 chars + ****), keep the existing encrypted value.
    const encryptIfNew = (newVal: string, existingEncrypted: string) => {
      if (!newVal || newVal.endsWith('****')) return existingEncrypted ?? ''
      return encrypt(newVal)
    }

    const valores = {
      envMode,
      prod: {
        url: prod.url || existingProd.url || '',
        accessKey: encryptIfNew(prod.accessKey, existingProd.accessKey),
        secretKey: encryptIfNew(prod.secretKey, existingProd.secretKey),
      },
      dev: {
        url: dev.url || existingDev.url || '',
        accessKey: encryptIfNew(dev.accessKey, existingDev.accessKey),
        secretKey: encryptIfNew(dev.secretKey, existingDev.secretKey),
      },
    }

    if (existing) {
      await configuracionTienda.findOneAndUpdate({ nombre: 'facturacion-electronica' }, { valores })
    } else {
      await configuracionTienda.create({ nombre: 'facturacion-electronica', valores })
    }

    return { error: false, message: 'Configuración de facturación guardada correctamente' }
  } catch (err: any) {
    event.res.statusCode = 500
    return { error: true, message: err.message ?? 'Algo ha salido mal', err }
  }
})
