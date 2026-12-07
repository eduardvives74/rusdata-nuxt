import * as CryptoJS from 'crypto'
import axios from 'axios'
import moment from 'moment'
import { getFacturacionConfig } from '../../../utils/get-facturacion-config'

interface IRequestBody {
  serie: String
  tipoOperacion: Number | String
  items: any
  montoTotalImpuestos: Number
  totalVentaGravada: Number
  sumatoriaIgv: Number
  totalValorVenta: Number
  totalPrecioVenta: Number
  importeTotal: Number
  tipoMoneda: String
  adicional: any
  receptor: any
}

export default defineEventHandler(async (event) => {
  const {
    serie, tipoOperacion, items, montoTotalImpuestos, totalVentaGravada,
    sumatoriaIgv, totalValorVenta, totalPrecioVenta, importeTotal,
    tipoMoneda, adicional, receptor
  } = await readBody<IRequestBody>(event)

  try {
    const { url, accessKey, secretKey } = await getFacturacionConfig()
    const curentTimestamp = Math.floor(Date.now() / 1000)
    const signature = CryptoJS.createHmac('sha256', secretKey).update(`${accessKey}|${curentTimestamp}`).digest('hex')

    const response = await axios(`${url}/boleta`, {
      method: 'POST',
      data: { serie, tipoOperacion, items, montoTotalImpuestos, totalVentaGravada, sumatoriaIgv, totalValorVenta, totalPrecioVenta, importeTotal, tipoMoneda, adicional, receptor },
      headers: { Authorization: `Fo ${accessKey}:${signature}:${curentTimestamp}` }
    })

    return { error: false, message: 'Boleta emitida correctamente', resultado: response.data }
  } catch (err: any) {
    event.res.statusCode = 500
    // ponytail: no devolver `err` completo, incluye el header Authorization firmado
    const apiError = err?.response?.data ?? null
    return { error: true, message: apiError?.message ?? err.message ?? 'Algo ha salido mal. Intente nuevamente', apiError }
  }
})