import { getFacturaPDF } from '../../../utils/get-factura-pdf'

export default defineEventHandler(async (event) => {
  try {
    const { serie, numero } = getQuery(event)

    if (!serie || !numero) {
      event.res.statusCode = 400
      return { error: true, message: 'Los parámetros serie y numero son requeridos.' }
    }

    const pdfBuffer = await getFacturaPDF(String(serie), String(numero))
    const filename = `${serie}-${numero}.pdf`

    setHeaders(event, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
    })

    return pdfBuffer
  } catch (err: any) {
    event.res.statusCode = 500
    const apiError = err?.response?.data ?? null
    return { error: true, message: err.message ?? 'Error descargando PDF de facturación.', apiError }
  }
})
