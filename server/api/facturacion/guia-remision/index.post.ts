import * as CryptoJS from 'crypto'
import axios from 'axios'
import moment from 'moment'
import { getFacturacionConfig } from '../../../utils/get-facturacion-config'

interface IRequestBody {
  serie: String
  tipoDocumentoGuia: Number | String
  motivoTraslado: Number | String
  pesoBrutoTotal: Number | String
  unidadPesoBruto: String
  modalidadTraslado: Number | String
  fechaInicioTraslado: String
  ubigeoLlegada: Number | String
  direccionLlegada: String
  ubigeoPartida: Number | String
  direccionPartida: String
  adicional: any
  receptor: any
  items: Array<any>
}

export default defineEventHandler(async (event) => {
  const {
    serie, tipoDocumentoGuia, motivoTraslado, pesoBrutoTotal, unidadPesoBruto,
    modalidadTraslado, fechaInicioTraslado, ubigeoLlegada, direccionLlegada,
    ubigeoPartida, direccionPartida, adicional, receptor, items,
  } = await readBody<IRequestBody>(event)

  try {
    const { url, accessKey, secretKey } = await getFacturacionConfig()
    const curentTimestamp = moment().unix()
    const signature = CryptoJS.createHmac('sha256', secretKey).update(`${accessKey}|${curentTimestamp}`).digest('hex')

    const response = await axios(`${url}/guiaremitente`, {
      method: 'POST',
      data: {
        serie, tipoDocumentoGuia, motivoTraslado, pesoBrutoTotal, unidadPesoBruto,
        modalidadTraslado, fechaInicioTraslado, ubigeoLlegada, direccionLlegada,
        ubigeoPartida, direccionPartida, adicional, receptor, items,
      },
      headers: { Authorization: `Fo ${accessKey}:${signature}:${curentTimestamp}` },
    })

    return { error: false, message: 'Guía de remisión emitida correctamente', resultado: response.data }
  } catch (err: any) {
    event.res.statusCode = 500
    const errorMessage = err.response?.data?.message ?? err.message ?? 'Algo ha salido mal. Intente nuevamente'
    return { error: true, message: errorMessage, err }
  }
})
