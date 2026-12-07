import * as CryptoJS from 'crypto'
import moment from 'moment'
import { getFacturacionConfig } from '../../../utils/get-facturacion-config'

export default defineEventHandler(async (event) => {
  try {
    const { accessKey, secretKey } = await getFacturacionConfig()
    const curentTimestamp = moment().unix()
    const signature = CryptoJS.createHmac('sha256', secretKey).update(`${accessKey}|${curentTimestamp}`).digest('hex')
    return { error: false, signature }
  } catch (err: any) {
    event.res.statusCode = 500
    return { error: true, message: err.message ?? 'Algo ha salido mal. Intente nuevamente', err }
  }
})
