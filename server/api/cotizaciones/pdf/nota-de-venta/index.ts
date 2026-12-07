import QRCode from "qrcode";
import PDFDocument from "pdfkit";
import { Buffer } from "buffer";
import {
  numeroATexto,
  fechaDDMMYYYY,
  fechaYYYYMMDD,
  cleanText,
  renderProductosPaginado,
  renderFilasCabecera,
} from "~~/server/utils/functions";

export async function crearNotaDeVenta(data: any) {
  return new Promise<Buffer>(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: [595, 841],
        margin: 0,
        info: {
          Title: "Comprobante Rusdata",
          Author: "Rusdata",
        },
      });

      const chunks: any = [];

      const qrBuffer = await QRCode.toBuffer(
        `${data.documento.idEmisor}|${data.documento.codigoComprobante}|${
          data.documento.serie
        }|${data.documento.numero}|${
          data.documento.totalPrecioVenta
        }|${fechaYYYYMMDD(data.documento.fechaEmision)}|6|${
          data.documento.idReceptor
        }|${data.documento.digestValue}`,
        {
          errorCorrectionLevel: "H",
          margin: 1,
          width: 150,
        }
      );

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      doc.registerFont("Arial", "public/fonts/arial.ttf");
      doc.registerFont("ArialBlack", "public/fonts/ariblk.ttf");

      // Cabecera de cliente de alto variable: se mide una vez (es la misma en
      // todas las páginas) y la tabla de productos arranca donde termine, así
      // el recuadro de arriba crece y el de productos se reduce sin solaparse
      // ni encoger la letra.
      const CAJA_CLIENTE_Y = 130;
      const FIN_PRODUCTOS = 500; // el pie empieza en 509
      const filasCliente = [
        [{ label: "Cliente :", labelX: 36, valueX: 86, valueWidth: 490, value: data.informacionCliente.nombre, bold: true, fontSize: 9 }],
        [{ label: "R.U.C. :", labelX: 36, valueX: 86, valueWidth: 280, value: data.informacionCliente.documento }],
        [
          { label: "Dirección :", labelX: 36, valueX: 86, valueWidth: 280, value: data.informacionCliente.direccion },
          { label: "Moneda :", labelX: 378, valueX: 430, valueWidth: 150, value: data.monedaCotizacion.value == "$" ? "DOLARES" : "SOLES" },
        ],
        [
          { label: "Forma de Pago :", labelX: 36, valueX: 114, valueWidth: 250, value: data.documentosCondiciones.formaPago },
          { label: "Fecha Emisión :", labelX: 378, valueX: 456, valueWidth: 150, value: fechaDDMMYYYY(data.documentosCondiciones.fechaEmision) },
        ],
      ];

      const finCabecera = renderFilasCabecera(doc, filasCliente, {
        y: CAJA_CLIENTE_Y + 8,
        fontSize: 10,
        soloMedir: true,
      });
      // Nunca por debajo del alto original (75), para no cambiar el diseño
      // cuando los datos son cortos.
      const cajaClienteAlto = Math.max(75, finCabecera + 4 - CAJA_CLIENTE_Y);
      const tableHeaderY = CAJA_CLIENTE_Y + cajaClienteAlto + 15;

      const addPageTemplate = () => {
        doc.image("public/logo-rusdata.png", 30, 30, { width: 340 });

        doc
          .font("Arial")
          .fontSize(6)
          .text("Rusdata", 30, 90, { width: 200, align: "center" })
          .text("", 30, 98, {
            width: 200,
            align: "center",
          });

        doc.image("public/img/iconos/email.png", 60, 106, { width: 6 });
        doc.font("Arial").fontSize(6).text("", 70, 106);

        doc.image("public/img/iconos/web.png", 148, 106, { width: 6 });
        doc.text("", 158, 106);

        doc.image("public/img/iconos/whatsapp.png", 60, 114, { width: 6 });
        doc.text("", 70, 114);

        doc.image("public/img/iconos/facebook.png", 110, 114, { width: 6 });
        doc.text("Rusdata", 120, 114);

        doc.image("public/img/iconos/instagram.png", 148, 114, { width: 6 });
        doc.text("", 158, 114);

        doc.rect(380, 30, 200, 82).strokeColor("#000").stroke();

        doc
          .fillColor("#000")
          .font("Arial")
          .fontSize(16)
          .text("Rusdata", 380, 38, { width: 200, align: "center" });

        doc.font("ArialBlack").fontSize(10).text("NOTA DE VENTA", 380, 66, {
          width: 200,
          align: "center",
        });

        doc
          .font("Arial")
          .fontSize(16)
          .text(
            data.documento
              ? `Nº : ${data.documento.serie} - ${data.documento.numero}`
              : "",
            380,
            90,
            { width: 200, align: "center" }
          );

        doc.rect(30, CAJA_CLIENTE_Y, 550, cajaClienteAlto).strokeColor("#000").stroke();
        renderFilasCabecera(doc, filasCliente, { y: CAJA_CLIENTE_Y + 8, fontSize: 10 });

        const tableHeaders = [
          { x: 28, width: 80, text: "Código" },
          { x: 108, width: 250, text: "Descripción Producto" },
          { x: 358, width: 40, text: "Cant." },
          { x: 398, width: 90, text: "Precio Unitario" },
          { x: 488, width: 90, text: "Importe Total" },
        ];

        tableHeaders.forEach((header) => {
          doc
            .rect(header.x, tableHeaderY, header.width, 20)
            .strokeColor("#000")
            .stroke()
            .font("ArialBlack")
            .text(header.text, header.x, tableHeaderY + 4, {
              width: header.width,
              align: "center",
            });
        });

        doc
          .rect(28, tableHeaderY, 550, FIN_PRODUCTOS - tableHeaderY)
          .strokeColor("#000")
          .stroke();

        addFooter();
      };

      const addFooter = () => {
        doc.rect(28, 509, 275, 50).strokeColor("#000").stroke();
        doc.font("Arial").fontSize(9).text("Información adicional:", 35, 514, {
          width: 260,
          align: "center",
        });

        doc.rect(303, 509, 275, 50).strokeColor("#000").stroke();

        const totalsData = [
          {
            label: "Total Precio de Venta",
            value: data.montoTotal.toFixed(2),
          },
        ];

        totalsData.forEach((item, index) => {
          const y = 546 + index * 16;
          doc
            .font("Arial")
            .fontSize(9)
            .text(item.label, 306, y)
            .text(
              `${data.monedaCotizacion.value === "S" ? "S/." : "US$."}`,
              396,
              y
            )
            .text(item.value, 474, y, { width: 100, align: "right" });
        });

        doc.rect(28, 559, 550, 20).strokeColor("#000").stroke();
        doc
          .font("Arial")
          .fontSize(8)
          .text(
            `SON: ${numeroATexto(data.montoTotal)} ${
              data.monedaCotizacion.value === "S"
                ? "SOLES"
                : "DOLARES AMERICANOS"
            }`,
            35,
            564,
            { width: 500, align: "center" }
          );

        doc.rect(28, 586, 550, 65).strokeColor("#000").stroke();

        doc
          .font("Arial")
          .fontSize(10)
          .text("''SIRVASE ABONAR EN NUESTRAS CUENTAS''", 30, 590, {
            width: 550,
            align: "center",
          });

        const bankHeaders = [
          { x: 30, text: "BANCO", width: 137.5 },
          { x: 167.5, text: "MONEDA", width: 137.5 },
          { x: 305, text: "CUENTA", width: 137.5 },
          { x: 442.5, text: "CCI", width: 137.5 },
        ];

        bankHeaders.forEach((header) => {
          doc.font("ArialBlack").fontSize(10).text(header.text, header.x, 602, {
            width: header.width,
            align: "center",
          });
        });

        const accounts = [
          {
            banco: "BBVA",
            currency: "soles",
            account: "001101640100079081",
            cci: "011164-00010007908114",
          },
          {
            banco: "BBVA",
            currency: "dolares",
            account: "001101640100079103",
            cci: "011164-00010007910316",
          },
        ];

        accounts.forEach((account, index) => {
          const y = 616 + index * 13;
          doc
            .font("Arial")
            .fontSize(10)
            .text(account.banco, 30, y, { width: 137.5, align: "center" })
            .text(account.currency, 167.5, y, { width: 137.5, align: "center" })
            .text(account.account, 305, y, { width: 137.5, align: "center" })
            .text(account.cci, 442.5, y, { width: 137.5, align: "center" });
        });

        doc
          .font("Arial")
          .fontSize(10)
          .text("''GRACIAS POR SU PREFERENCIA''", 28, 660, {
            width: 550,
            align: "center",
          });

        doc.image(qrBuffer, 28, 660, {
          width: 60,
          height: 60,
        });

        doc
          .fontSize(8)
          .font("Helvetica")
          .text("Para visualizar el presente documento ingrese a: ", 130, 680, {
            continued: true,
          })
          .font("Helvetica-Bold")
          .text("cpe.telemovil.global", {
            continued: true,
          })
          .font("Helvetica")
          .text("o en http://www.sunat.gob.pe con su clave SOL.", {
            width: 550,
          });

        doc
          .fontSize(8)
          .font("Helvetica")
          .text("Representación impresa de la ", 120, 691, {
            continued: true,
          })
          .font("Helvetica-Bold")
          .text("FACTURA ELECTRÓNICA", { continued: true })
          .font("Helvetica")
          .text(
            " . Autorizado mediante la Resolución: Nº 034-030-0000103/SUNAT",
            {
              continued: true,
            }
          )
          .text("\nwww.facturaonline.pe", {
            width: 550,
            align: "center",
          });

        doc
          .font("ArialBlack")
          .fontSize(12)
          .text("SOFTWARE, HARDWARE Y NETWORKING", 28, 720, {
            width: 550,
            align: "center",
          });
        doc.image("public/img/pdf/marcas-pdf.png", 28, 740, { width: 550 });
      };

      const addProducts = () => {
        renderProductosPaginado(doc, data.productosCotizacion, {
          // El contenedor arranca en tableHeaderY; la cabecera ocupa 20px y se
          // dejan 10 de aire. Caben las filas que entren en lo que quede.
          startY: tableHeaderY + 30,
          endY: FIN_PRODUCTOS - 4,
          nuevaPagina: addPageTemplate,
          columnas: [
            { x: 28, width: 70, align: "center", valor: (p: any) => cleanText(p.sku) },
            { x: 108, width: 250, align: "left", valor: (p: any) => cleanText(p.nombre) },
            { x: 358, width: 40, align: "center", wrap: false, valor: (p: any) => p.cantidad.toString() },
            { x: 398, width: 90, align: "center", wrap: false, valor: (p: any) => parseFloat(p.precio_unitario).toFixed(2) },
            { x: 488, width: 90, align: "center", wrap: false, valor: (p: any) => (p.cantidad * p.precio_unitario).toFixed(2) },
          ],
        });
      };

      addProducts();
      doc.end();
    } catch (err) {
      console.error(err);

      return {
        error: true,
        code: "ERROR",
        message: "Algo ha salido mal.",
      };
    }
  });
}
