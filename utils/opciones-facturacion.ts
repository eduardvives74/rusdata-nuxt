const tipoDocumentoOpt = [
  {
    nombre: "DNI",
    tipo: "dni",
  },
  {
    nombre: "RUC",
    tipo: "ruc",
  },
  {
    nombre: "Carnet de Extranjeria",
    tipo: "ce",
  },
  {
    nombre: "Otro",
    tipo: "otro",
  },
];
const documentosOpts = [
  "PROFORMA",
  "FACTURA",
  "BOLETA ELECTRONICA",
  "GUIA DE REMISION ELECTRONICA",
  "NOTA DE VENTA",
  "ORDEN DE COMPRA",
];
const condicionCreditoOpts = [
  "Crédito 15 días",
  "Crédito 30 días",
  "Crédito 45 días",
  "Deposito a cuenta",
  "EFECTIVO",
  "Letra 75 días",
  "Otro Medio de Pago",
  "Tarjeta de Crédito",
  "Transferencia",
];

const monedasOpts = [
  {
    label: "USD $",
    value: "$",
  },
  {
    label: "Soles S/",
    value: "S",
  },
];

const tiposFacturaOpts = [
  'GRAVADA',
  'EXONERADA',
  'INAFECTA',
  'GRATUITA',
  'EXPORTACION',
];

export { tipoDocumentoOpt, documentosOpts, condicionCreditoOpts, monedasOpts, tiposFacturaOpts };