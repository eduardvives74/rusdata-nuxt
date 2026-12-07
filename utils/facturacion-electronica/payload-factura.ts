// Sin imports de Nuxt: lo usan el cliente (emitir factura) y el servidor (nota de crédito).
const formasPago = [
  { label: 'Yape', codigo: '003' },
  { label: 'Plin', codigo: '003' },
  { label: 'A crédito', codigo: '999' },
  { label: 'T. Débito', codigo: '005' },
  { label: 'Efectivo', codigo: '008' },
  { label: 'T. Cédito', codigo: '006' },
  { label: 'Déposito Cuenta', codigo: '001' },
  { label: 'Trans. Fondos', codigo: '003' },
];

// SUNAT catalog values per invoice type
const TIPO_FACTURA_CONFIG: Record<string, { tipoAfectacionIgv: string; codigoTributo: string; porcentajeImpuesto: number }> = {
  GRAVADA:     { tipoAfectacionIgv: '10', codigoTributo: '1000', porcentajeImpuesto: 18 },
  EXONERADA:   { tipoAfectacionIgv: '20', codigoTributo: '9997', porcentajeImpuesto: 0 },
  INAFECTA:    { tipoAfectacionIgv: '30', codigoTributo: '9998', porcentajeImpuesto: 0 },
  GRATUITA:    { tipoAfectacionIgv: '15', codigoTributo: '9996', porcentajeImpuesto: 18 },
  EXPORTACION: { tipoAfectacionIgv: '40', codigoTributo: '9995', porcentajeImpuesto: 0 },
};

export const construirFactura = (data: any) => {

  const responseData = {
    documento: null as any,
    error: false,
    message: '',
  };

  const tipoFactura: string = data.documentosCondiciones?.tipoFactura ?? 'GRAVADA';
  const tipoConfig = TIPO_FACTURA_CONFIG[tipoFactura] ?? TIPO_FACTURA_CONFIG.GRAVADA;
  const esExportacion = tipoFactura === 'EXPORTACION';

  if (!esExportacion && data.informacionCliente.tipoDocumento.tipo !== 'ruc') {
    responseData.message = 'Se emite factura solo con RUC.';
    responseData.error = true;
  }

  if (esExportacion && data.informacionCliente.tipoDocumento.tipo !== 'otro') {
    responseData.message = 'Para facturas de exportación el tipo de documento del receptor debe ser "Otro".';
    responseData.error = true;
  }

  if (data.informacionCliente.documento === '') {
    responseData.message = 'No se ha ingresado el número de documento.';
    responseData.error = true;
  }

  if (data.productosCotizacion.length <= 0) {
    responseData.message = 'No se ha agregado ningún producto.';
    responseData.error = true;
  }

  if (esExportacion && !data.documentosCondiciones?.codigoProductoSunat) {
    responseData.message = 'Para facturas de exportación debe ingresar el Código UNSPSC (campo "Cód. UNSPSC").';
    responseData.error = true;
  }

  // UNSPSC must be at class level (3rd level): digits 5-6 (CC part) must be non-zero
  // Format: SSFFCCPP — e.g. 43211500 is valid, 43200000 is not (class=00)
  if (esExportacion && data.documentosCondiciones?.codigoProductoSunat) {
    const unspsc = Number(data.documentosCondiciones.codigoProductoSunat);
    const claseParte = Math.floor(unspsc / 100) % 100;
    if (claseParte === 0) {
      responseData.message = 'El código UNSPSC debe estar al menos en el nivel de clase (tercer nivel). Los dígitos 5-6 no pueden ser 00. Ej: 43211500.';
      responseData.error = true;
    }
  }

  const formaPagoSeleccionada = formasPago.find(
    (f) => f.label === data.documentosCondiciones?.formaPago
  );
  const codigoFormaPago = formaPagoSeleccionada?.codigo ?? '008';
  const tipoMoneda = data.monedaCotizacion.value === 'S' ? 'PEN' : 'USD';

  // Build items and accumulate totals
  const items: any[] = [];
  let totalBase = 0;   // net amount (without IGV) for gravada; total for others
  let totalIGV = 0;    // IGV amount
  let totalPrecio = 0; // total amount the client pays

  data.productosCotizacion.forEach((producto: any) => {
    const precio = parseFloat(producto.precio_unitario);
    const cantidad = producto.cantidad;

    let valorUnitario: number;
    let precioVentaUnitario: number;
    let tipoPrecioVentaUnitario = '01';
    let montoTotalImpuestosItem: number;
    let baseAfectacionIgv: number;
    let montoAfectacionIgv: number;
    let valorVenta: number;

    switch (tipoFactura) {
      case 'GRAVADA':
        valorUnitario = precio / 1.18;
        precioVentaUnitario = precio;
        montoTotalImpuestosItem = (precio - precio / 1.18) * cantidad;
        baseAfectacionIgv = (precio / 1.18) * cantidad;
        montoAfectacionIgv = montoTotalImpuestosItem;
        valorVenta = (precio / 1.18) * cantidad;
        totalBase += valorVenta;
        totalIGV += montoTotalImpuestosItem;
        totalPrecio += precio * cantidad;
        break;

      case 'EXONERADA':
      case 'INAFECTA':
      case 'EXPORTACION':
        // Prices entered without IGV
        valorUnitario = precio;
        precioVentaUnitario = precio;
        montoTotalImpuestosItem = 0;
        baseAfectacionIgv = precio * cantidad;
        montoAfectacionIgv = 0;
        valorVenta = precio * cantidad;
        totalBase += valorVenta;
        totalPrecio += precio * cantidad;
        break;

      case 'GRATUITA':
        // Free items: valorUnitario = 0, precioVentaUnitario is the reference price
        valorUnitario = 0;
        precioVentaUnitario = precio;
        tipoPrecioVentaUnitario = '02';
        montoTotalImpuestosItem = 0;
        baseAfectacionIgv = (precio / 1.18) * cantidad;
        montoAfectacionIgv = (precio / 1.18) * 0.18 * cantidad;
        valorVenta = (precio / 1.18) * cantidad;
        totalBase += valorVenta;
        totalIGV += montoAfectacionIgv;
        totalPrecio += precio * cantidad;
        break;

      default:
        valorUnitario = precio / 1.18;
        precioVentaUnitario = precio;
        montoTotalImpuestosItem = (precio - precio / 1.18) * cantidad;
        baseAfectacionIgv = (precio / 1.18) * cantidad;
        montoAfectacionIgv = montoTotalImpuestosItem;
        valorVenta = (precio / 1.18) * cantidad;
        totalBase += valorVenta;
        totalIGV += montoTotalImpuestosItem;
        totalPrecio += precio * cantidad;
    }

    const item: any = {
      unidadMedidaCantidad: 'NIU',
      cantidad,
      descripcion: producto.nombre,
      valorUnitario,
      precioVentaUnitario,
      tipoPrecioVentaUnitario,
      montoTotalImpuestosItem,
      baseAfectacionIgv,
      montoAfectacionIgv,
      porcentajeImpuesto: tipoConfig.porcentajeImpuesto,
      tipoAfectacionIgv: tipoConfig.tipoAfectacionIgv,
      codigoTributo: tipoConfig.codigoTributo,
      valorVenta,
    };

    if (esExportacion && data.documentosCondiciones?.codigoProductoSunat) {
      item.codigoProductoSunat = Number(data.documentosCondiciones.codigoProductoSunat);
    }

    items.push(item);
  });

  // Build document-level payload
  const datosFactura: any = {
    serie: data.seriesFacturacion.facturas,
    tipoOperacion: esExportacion ? '0200' : '0101',
    items,
    tipoMoneda,
    adicional: { formaPago: [codigoFormaPago] },
  };

  if (esExportacion) {
    datosFactura.receptor = {
      tipo: '0',
      nro: data.informacionCliente.documento,
      razonSocial: data.informacionCliente.nombre,
      direccionFiscal: data.informacionCliente.direccion || '-',
    };
  } else {
    datosFactura.receptor = {
      tipo: 6,
      nro: data.informacionCliente.documento,
    };
  }

  // Type-specific totals
  switch (tipoFactura) {
    case 'GRAVADA':
      datosFactura.montoTotalImpuestos = totalIGV;
      datosFactura.totalVentaGravada = totalBase;
      datosFactura.sumatoriaIgv = totalIGV;
      datosFactura.totalValorVenta = totalBase;
      datosFactura.totalPrecioVenta = totalPrecio;
      datosFactura.importeTotal = totalPrecio;
      break;

    case 'EXONERADA':
      datosFactura.montoTotalImpuestos = 0;
      datosFactura.totalVentaExonerada = totalBase;
      datosFactura.totalValorVenta = totalBase;
      datosFactura.totalPrecioVenta = totalBase;
      datosFactura.importeTotal = totalBase;
      break;

    case 'INAFECTA':
      datosFactura.montoTotalImpuestos = 0;
      datosFactura.totalVentaInafecta = totalBase;
      datosFactura.totalValorVenta = totalBase;
      datosFactura.totalPrecioVenta = totalBase;
      datosFactura.importeTotal = totalBase;
      break;

    case 'GRATUITA':
      datosFactura.montoTotalImpuestos = 0;
      datosFactura.totalVentaGratuita = totalBase;
      datosFactura.sumatoriaIgvGratuitas = totalIGV;
      datosFactura.totalValorVenta = 0;
      datosFactura.totalPrecioVenta = 0;
      datosFactura.importeTotal = 0;
      break;

    case 'EXPORTACION':
      datosFactura.montoTotalImpuestos = 0;
      datosFactura.totalVentaExportacion = totalBase;
      datosFactura.totalValorVenta = totalBase;
      datosFactura.totalPrecioVenta = totalBase;
      datosFactura.importeTotal = totalBase;
      break;
  }

  // Venta al crédito: la sola presencia de `adicional.credito` marca el comprobante
  // como crédito ante SUNAT y lista las cuotas en el XML/PDF.
  const cuotas: any[] = data.documentosCondiciones?.cuotas ?? [];
  if (cuotas.length > 0) {
    const pendiente = Number(datosFactura.importeTotal.toFixed(2));
    const sumaCuotas = Number(
      cuotas.reduce((acc: number, c: any) => acc + Number(c.monto), 0).toFixed(2)
    );

    if (sumaCuotas !== pendiente) {
      responseData.message = `La suma de las cuotas (${sumaCuotas}) debe ser igual al importe total (${pendiente}).`;
      responseData.error = true;
    }

    datosFactura.adicional.credito = cuotas.map((c: any, i: number) => ({
      identificadorCuota: `Cuota${String(i + 1).padStart(3, '0')}`,
      montoPagoCuota: Number(Number(c.monto).toFixed(2)),
      fechaPagoCuota: c.fechaVencimiento,
    }));
    datosFactura.adicional.montoPendientePagoCredito = pendiente;
  }

  // Retención del IGV: descuento global código 62 (Catálogo 53), no afecta importeTotal
  const retencionIgv = Number(data.documentosCondiciones?.retencionIgv ?? 0);
  if (retencionIgv > 0 && datosFactura.importeTotal > 0) {
    const base = Number(datosFactura.importeTotal.toFixed(2));
    const factor = retencionIgv / 100; // 3% -> 0.03, 6% -> 0.06
    datosFactura.cargosDescuentosGlobales = [
      {
        indicador: 'descuento',
        codigoCargoDescuento: '62',
        factorCargoDescuento: factor,
        montoCargoDescuento: Number((base * factor).toFixed(2)),
        baseCargoDescuento: base,
      },
    ];
  }

  return { datosFactura, ...responseData };
};
