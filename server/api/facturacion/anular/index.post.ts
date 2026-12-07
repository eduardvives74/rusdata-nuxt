import * as CryptoJS from 'crypto'
import axios from 'axios'
import moment from 'moment'
import { Cotizaciones as cotizaciones, configuracionTienda } from '../../../dbModels'
import { getFacturacionConfig } from '../../../utils/get-facturacion-config'
import { construirFactura } from '~~/utils/facturacion-electronica/payload-factura'

const TIPOS: Record<string, string> = { 'FACTURA': '01', 'BOLETA ELECTRONICA': '03' }

// Guarda la NC como un registro propio (tipo 'NOTA DE CREDITO') para que salga en el listado,
// pestañas, filtros y descarga PDF igual que las facturas.
async function registrarNotaCredito(cotizacion: any, notaCredito: any, motivo: string, tipoComprobante: string) {
  const { _id, createdAt, updatedAt, __v, ...original } = cotizacion.toObject()
  const { anulado, anulacion, ...docOriginal } = original.documento
  const nc: any = await cotizaciones.create({
    ...original,
    documentosCondiciones: { ...original.documentosCondiciones, documento: 'NOTA DE CREDITO', cuotas: [], retencionIgv: 0 },
    // ponytail: campos que la API no devuelva en la NC (moneda, items...) se toman de la factura original
    documento: {
      ...docOriginal,
      ...notaCredito,
      codigoComprobante: notaCredito.codigoComprobante ?? '07',
      tipoComprobanteAfectado: tipoComprobante,
      serieAfectado: docOriginal.serie,
      numeroAfectado: docOriginal.numero,
      motivo,
    },
  })
  await cotizaciones.updateOne({ _id }, { $set: { 'documento.anulacion.notaCreditoId': nc._id } })
  return nc._id
}

// modo 'baja' (default): comunicación de baja SUNAT (facturas y boletas).
// modo 'nota-credito' (solo facturas): Nota de Crédito catálogo 09 código 01 "Anulación de la operación" que referencia la factura.
export default defineEventHandler(async (event) => {
  const { id, motivo, modo } = await readBody<{ id: string, motivo: string, modo?: 'baja' | 'nota-credito' }>(event)

  if (!id || !motivo?.trim()) {
    event.res.statusCode = 400
    return { error: true, message: 'El id y el motivo de anulación son requeridos.' }
  }

  try {
    const cotizacion: any = await cotizaciones.findById(id)
    const doc = cotizacion?.documento
    const tipoComprobante = TIPOS[cotizacion?.documentosCondiciones?.documento]

    if (!doc?.serie || !doc?.numero || !tipoComprobante) {
      event.res.statusCode = 400
      return { error: true, message: 'Solo se pueden anular facturas o boletas emitidas.' }
    }
    // NC ya emitida antes de que existiera el registro en el listado: solo registrarla
    if (doc.anulado && doc.anulacion?.notaCredito && !doc.anulacion.notaCreditoId) {
      const notaCreditoId = await registrarNotaCredito(cotizacion, doc.anulacion.notaCredito, doc.anulacion.motivo, tipoComprobante)
      return { error: false, message: 'Nota de Crédito registrada en el listado', notaCreditoId }
    }
    if (doc.anulado) {
      event.res.statusCode = 400
      return { error: true, message: 'El documento ya fue anulado.' }
    }
    if (modo === 'nota-credito' && tipoComprobante !== '01') {
      event.res.statusCode = 400
      return { error: true, message: 'La nota de crédito solo aplica a facturas.' }
    }

    const { url, accessKey, secretKey } = await getFacturacionConfig()
    const curentTimestamp = moment().unix()
    const signature = CryptoJS.createHmac('sha256', secretKey).update(`${accessKey}|${curentTimestamp}`).digest('hex')
    const headers = { Authorization: `Fo ${accessKey}:${signature}:${curentTimestamp}` }

    let response: any
    let notaCredito: any = null

    if (modo === 'nota-credito') {
      const series: any = await configuracionTienda.findOne({ nombre: 'series-facturacion' })
      const serieNC = series?.valores?.nota_credito
      if (!serieNC) {
        event.res.statusCode = 400
        return { error: true, message: 'Configure la serie de Notas de Crédito (Configuración > Facturación Electrónica).' }
      }

      // Mismos ítems, receptor y totales que la factura original
      const { datosFactura, error, message } = construirFactura({ ...cotizacion.toObject(), seriesFacturacion: { facturas: serieNC } })
      if (error) {
        event.res.statusCode = 400
        return { error: true, message }
      }
      const { adicional, cargosDescuentosGlobales, tipoOperacion, ...base } = datosFactura

      // ponytail: la API exige 'serieAfectado' (error real); numero/tipo siguen el mismo patrón *Afectado. Si pide otro campo, el error lo nombrará.
      response = await axios(`${url}/notacredito`, {
        method: 'POST',
        data: {
          ...base,
          serie: serieNC,
          tipoNotaCredito: '01',
          motivo: motivo.trim(),
          descripcion: motivo.trim(), // sustento de la NC (API: "descripcion cannot be null")
          tipoComprobanteAfectado: tipoComprobante,
          serieAfectado: doc.serie,
          numeroAfectado: Number(doc.numero),
        },
        headers,
      })
      notaCredito = response.data
    } else {
      const fechaEmisionDocs = moment(doc.fechaEmision ?? cotizacion.documentosCondiciones?.fechaEmision ?? cotizacion.createdAt).format('YYYY-MM-DD')
      // ponytail: ruta tomada de la doc de facturaonline (comunicacionbaja); confirmar con el proveedor si boletas requieren /resumen
      response = await axios(`${url}/comunicacionbaja`, {
        method: 'POST',
        data: {
          fechaEmisionDocs,
          items: [{ descripcion: motivo.trim(), serie: doc.serie, numero: String(doc.numero), tipoComprobante }],
        },
        headers,
      })
    }

    await cotizaciones.updateOne({ _id: id }, {
      $set: {
        'documento.anulado': true,
        'documento.anulacion': { motivo: motivo.trim(), fecha: new Date(), resultado: response.data, notaCredito },
      },
    })

    const notaCreditoId = notaCredito ? await registrarNotaCredito(cotizacion, notaCredito, motivo.trim(), tipoComprobante) : null

    const mensaje = notaCredito
      ? `Factura anulada con Nota de Crédito ${notaCredito.serie ?? ''}-${notaCredito.numero ?? ''}`
      : 'Documento anulado correctamente'
    return { error: false, message: mensaje, resultado: response.data, notaCreditoId }
  } catch (err: any) {
    event.res.statusCode = 500
    const apiError = err?.response?.data ?? null
    return { error: true, message: apiError?.message ?? apiError?.msg ?? err.message ?? 'Algo ha salido mal. Intente nuevamente', apiError }
  }
})
