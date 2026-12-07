import { configuracionTienda } from '../dbModels'
import { decrypt } from './facturacion-crypto'

export interface FacturacionConfig {
  envMode: string
  url: string
  accessKey: string
  secretKey: string
}

export async function getFacturacionConfig(): Promise<FacturacionConfig> {
  const data: any = await configuracionTienda.findOne({ nombre: 'facturacion-electronica' })

  if (!data?.valores) {
    throw new Error('Configuración de facturación no encontrada en la base de datos')
  }

  const { envMode, prod, dev } = data.valores
  const creds = envMode === 'PRODUCCION' ? prod : dev

  if (!creds?.url || !creds?.accessKey || !creds?.secretKey) {
    throw new Error(`Configuración de facturación incompleta para el modo ${envMode}`)
  }

  return {
    envMode,
    url: creds.url,
    accessKey: decrypt(creds.accessKey),
    secretKey: decrypt(creds.secretKey),
  }
}
