import * as CryptoJS from 'crypto'
import axios from 'axios'
import moment from 'moment'
import { getFacturacionConfig } from './get-facturacion-config'

export async function getFacturaPDF(serie: string, numero: number | string): Promise<Buffer> {
  const id = `${serie}${numero}`
  const { url, accessKey, secretKey } = await getFacturacionConfig()
  const timestamp = moment().unix()
  const signature = CryptoJS.createHmac('sha256', secretKey).update(`${accessKey}|${timestamp}`).digest('hex')

  const response = await axios(`${url}/factura/${id}/exportar`, {
    method: 'GET',
    params: { tipo: 'pdf' },
    headers: { Authorization: `Fo ${accessKey}:${signature}:${timestamp}` },
    responseType: 'arraybuffer',
  })

  return Buffer.from(response.data)
}
