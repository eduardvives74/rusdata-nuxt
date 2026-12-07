// Comprobación de la cabecera de cliente de los PDF (factura / boleta / nota de venta).
// Ejecutar desde la raíz del proyecto: node scripts/check-cabecera-pdf.mjs
import assert from "node:assert/strict";
import PDFDocument from "pdfkit";
import { renderFilasCabecera } from "../server/api/functions.ts";

const doc = new PDFDocument({ size: [595, 841], margin: 0 });
doc.registerFont("Arial", "public/fonts/arial.ttf");
doc.registerFont("ArialBlack", "public/fonts/ariblk.ttf");

const CAJA_Y = 130;
const Y0 = CAJA_Y + 8;

const filas = (direccion) => [
  [{ label: "Cliente :", labelX: 36, valueX: 86, valueWidth: 490, value: "JUVA GROUP E.I.R.L.", bold: true, fontSize: 9 }],
  [{ label: "R.U.C. :", labelX: 36, valueX: 86, valueWidth: 280, value: "20613475169" }],
  [
    { label: "Dirección :", labelX: 36, valueX: 86, valueWidth: 280, value: direccion },
    { label: "Moneda :", labelX: 378, valueX: 430, valueWidth: 150, value: "SOLES" },
  ],
  [
    { label: "Forma de Pago :", labelX: 36, valueX: 114, valueWidth: 250, value: "Depósito en cuenta" },
    { label: "Fecha Emisión :", labelX: 378, valueX: 456, valueWidth: 150, value: "31/08/2026" },
  ],
];

const CORTA = "AV. LIMA 100";
const LARGA = "AV. PAMPA DE CAMARONES NRO 619 PAMPA DE CAMARONES - CERRO COLORADO - AREQUIPA";

const medir = (fs, opts = {}) =>
  renderFilasCabecera(doc, fs, { y: Y0, fontSize: 10, soloMedir: true, ...opts });

const finCorta = medir(filas(CORTA));
const finLarga = medir(filas(LARGA));

doc.font("Arial").fontSize(10);
const lineHeight = doc.currentLineHeight();
const altoDireccionLarga = doc.heightOfString(LARGA, { width: 280 });

// 1. Una dirección de varias líneas empuja hacia abajo lo que viene detrás.
assert.ok(altoDireccionLarga > lineHeight * 1.5, "la dirección de prueba debería ocupar >1 línea");
assert.ok(
  finLarga - finCorta >= altoDireccionLarga - lineHeight - 0.5,
  `la cabecera no creció lo suficiente: ${finCorta} -> ${finLarga}`
);

// 2. La fila de "Forma de Pago" empieza por debajo del final de la dirección
//    (esto es lo que antes se solapaba con y fijas 166/180).
const finHastaDireccion = medir(filas(LARGA).slice(0, 3));
assert.ok(
  finHastaDireccion >= Y0 + lineHeight + lineHeight + altoDireccionLarga,
  "la fila de Forma de Pago se solaparía con la dirección"
);

// 3. La caja crece y la tabla de productos arranca más abajo, pero sigue
//    dejando sitio para productos antes del pie (500).
const alto = Math.max(75, finLarga + 4 - CAJA_Y);
const tableHeaderY = CAJA_Y + alto + 15;
assert.ok(alto > 75, "con dirección larga la caja debería pasar de 75");
assert.ok(tableHeaderY + 30 < 500 - 20, "no queda espacio para productos");

// 4. Con datos cortos el diseño queda donde estaba (caja 75, tabla en 220).
const altoCorta = Math.max(75, finCorta + 4 - CAJA_Y);
assert.ok(Math.abs(altoCorta - 75) < 1, `la caja corta cambió de tamaño: ${altoCorta}`);
assert.ok(Math.abs(CAJA_Y + altoCorta + 15 - 220) < 1, "la tabla se movió con datos cortos");

console.log("OK — cabecera variable:", { finCorta, finLarga, alto, tableHeaderY });
