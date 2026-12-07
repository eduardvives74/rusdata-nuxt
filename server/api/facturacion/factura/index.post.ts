import * as CryptoJS from 'crypto'
import axios from 'axios'
import moment from 'moment'
import { getFacturacionConfig } from '../../../utils/get-facturacion-config'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  try {
    const { url, accessKey, secretKey } = await getFacturacionConfig()
    const curentTimestamp = moment().unix()
    const signature = CryptoJS.createHmac('sha256', secretKey).update(`${accessKey}|${curentTimestamp}`).digest('hex')

    const response = await axios(`${url}/factura`, {
      method: 'POST',
      data: body,
      headers: { Authorization: `Fo ${accessKey}:${signature}:${curentTimestamp}` }
    })

    return { error: false, message: 'Factura emitida correctamente', resultado: response.data }
  } catch (err: any) {
    event.res.statusCode = 500
    const apiError = err?.response?.data ?? null
    return { error: true, message: err.message ?? 'Algo ha salido mal. Intente nuevamente', apiError, err }
  }
})
