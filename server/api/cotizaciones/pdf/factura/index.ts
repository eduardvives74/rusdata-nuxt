import QRCode from 'qrcode';
import PDFDocument from "pdfkit";
import { Buffer } from "buffer";
import { numeroATexto, fechaDDMMYYYY, fechaYYYYMMDD, cleanText, fitTextInBox, renderProductosPaginado, renderFilasCabecera } from "~~/server/utils/functions";

export async function crearFactura(data: any) {
  return new Promise<Buffer>( async (resolve, reject) => {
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

      // Venta al crédito: por cuotas registradas o por forma de pago seleccionada
      const cuotas: any[] = data.documentosCondiciones?.cuotas ?? [];
      const esCredito =
        cuotas.length > 0 || data.documentosCondiciones?.formaPago === "A crédito";
      const simboloMoneda = data.monedaCotizacion.value === "S" ? "S/" : "US$";
      const nombreCuota = (i: number) => `Cuota${String(i + 1).padStart(3, "0")}`;
      // "YYYY-MM-DD" -> "DD/MM/YYYY" sin pasar por Date: new Date("2026-09-05")
      // es UTC y getDate() local corre un día en husos detrás de UTC (ej. Lima).
      const fechaCuota = (f: string) => (f ?? "").split("-").reverse().join("/");
      // La Nota de Crédito reutiliza esta plantilla (mismo diseño, otro título y referencia a la factura)
      const esNotaCredito = data.documentosCondiciones?.documento === "NOTA DE CREDITO";
      const titulo = esNotaCredito ? "NOTA DE CRÉDITO ELECTRÓNICA" : "FACTURA ELECTRÓNICA";

       // Genera el QR como una imagen PNG en base64
      const qrBuffer = await QRCode.toBuffer(`${data.documento.idEmisor}|${data.documento.codigoComprobante}|${data.documento.serie}|${data.documento.numero}|${data.documento.montoTotalImpuestos.toFixed(2)}|${data.documento.totalPrecioVenta}|${fechaYYYYMMDD(data.documento.fechaEmision)}|6|${data.documento.idReceptor	}|${data.documento.digestValue}`, {
        errorCorrectionLevel: 'H',
        margin: 1,
        width: 150
      });


      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      // Register fonts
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
          { label: "Moneda :", labelX: 378, valueX: 430, valueWidth: 150, value: data.documento.tipoMonedaHuman },
        ],
        [
          esNotaCredito
            ? { label: "Modifica A :", labelX: 36, valueX: 96, valueWidth: 280, value: `${data.documento.serieAfectado} - ${data.documento.numeroAfectado} || Sustento : ${data.documento.motivo ?? ""}` }
            : { label: "Forma de Pago :", labelX: 36, valueX: 114, valueWidth: 250, value: esCredito ? "Crédito" : data.documento.tipoFormaPagoHuman },
          { label: "Fecha Emisión :", labelX: 378, valueX: 456, valueWidth: 150, value: fechaDDMMYYYY(data.documento.fechaEmision) },
        ],
      ];

      // Primera cuota bajo la forma de pago; el detalle completo va en el
      // cronograma de la última página.
      if (cuotas.length > 0) {
        const primera = cuotas[0];
        filasCliente.push([
          {
            label: "",
            labelX: 36,
            valueX: 36,
            valueWidth: 340,
            value: `${nombreCuota(0)} /  Fecha de Vencimiento : ${fechaCuota(primera.fechaVencimiento)}   Monto: ${simboloMoneda} ${Number(primera.monto).toFixed(2)}`,
            bold: true,
            fontSize: 9,
          },
        ] as any);
      }

      const finCabecera = renderFilasCabecera(doc, filasCliente, {
        y: CAJA_CLIENTE_Y + 8,
        fontSize: 10,
        soloMedir: true,
      });
      // Nunca por debajo del alto original (75), para no cambiar el diseño
      // cuando los datos son cortos.
      const cajaClienteAlto = Math.max(75, finCabecera + 4 - CAJA_CLIENTE_Y);
      const tableHeaderY = CAJA_CLIENTE_Y + cajaClienteAlto + 15;

      // Function to add page template
      const addPageTemplate = () => {
        // Header
        doc.image("public/logo-rusdata.png", 30, 30, { width: 340 });

        // Company Info
        doc
          .font("Arial")
          .fontSize(6)
          .text("Rusdata", 30, 90, { width: 200, align: "center" })
          .text("", 30, 98, {
            width: 200,
            align: "center",
          });

        // Contact Icons & Info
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

        // RUC Box
        doc.rect(380, 30, 200, 82).strokeColor("#000").stroke();

        doc
          .fillColor("#000")
          .font("Arial")
          .fontSize(16)
          .text("Rusdata", 380, 38, { width: 200, align: "center" });

        doc
          .font("ArialBlack")
          .fontSize(10)
          .text(titulo, 380, 66, {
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

        // Client Information
        doc.rect(30, CAJA_CLIENTE_Y, 550, cajaClienteAlto).strokeColor("#000").stroke();
        renderFilasCabecera(doc, filasCliente, { y: CAJA_CLIENTE_Y + 8, fontSize: 10 });

        // Products Table Header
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

        // Products container
        doc
          .rect(28, tableHeaderY, 550, FIN_PRODUCTOS - tableHeaderY)
          .strokeColor("#000")
          .stroke();

        // Footer sections
        addFooter();
      };

      const getTotalsData = () => {
        const tipoFactura: string = data.documentosCondiciones?.tipoFactura ?? 'GRAVADA';
        const total = data.montoTotal.toFixed(2);
        const cero = '0.00';
        switch (tipoFactura) {
          case 'EXONERADA':
            return [
              { label: 'Venta Exonerada', value: total },
              { label: 'Total I.G.V.', value: cero },
              { label: 'Total Precio de Venta', value: total },
            ];
          case 'INAFECTA':
            return [
              { label: 'Venta Inafecta', value: total },
              { label: 'Total I.G.V.', value: cero },
              { label: 'Total Precio de Venta', value: total },
            ];
          case 'GRATUITA':
            return [
              { label: 'Venta Gratuita', value: total },
              { label: 'I.G.V. Referencial', value: cero },
              { label: 'Total Precio de Venta', value: cero },
            ];
          case 'EXPORTACION':
            return [
              { label: 'Venta Exportación', value: total },
              { label: 'Total I.G.V.', value: cero },
              { label: 'Total Precio de Venta', value: total },
            ];
          default: // GRAVADA
            return [
              { label: 'Venta Gravada', value: data.subTotal.toFixed(2) },
              { label: 'Total I.G.V.', value: data.IGV.toFixed(2) },
              { label: 'Total Precio de Venta', value: total },
            ];
        }
      };

      const getMontoParaLetras = () => {
        const tipoFactura: string = data.documentosCondiciones?.tipoFactura ?? 'GRAVADA';
        return tipoFactura === 'GRATUITA' ? 0 : data.montoTotal;
      };

      const addFooter = () => {
        // Informacion Adicional
        doc.rect(28, 509, 275, 50).strokeColor("#000").stroke();
        doc
          .font("Arial")
          .fontSize(9)
          .text("Información adicional:", 35, 514, {
            width: 260,
            align: "center",
          });

        // Totals section
        doc.rect(303, 509, 275, 50).strokeColor("#000").stroke();

        const totalsData = getTotalsData();

        totalsData.forEach((item, index) => {
          const y = 514 + index * 16;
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

        //Total Text
        doc.rect(28, 559, 550, 20).strokeColor("#000").stroke();
        doc
          .font("Arial")
          .fontSize(8)
          .text(
            `SON: ${numeroATexto(getMontoParaLetras())} ${
              data.monedaCotizacion.value === "S"
                ? "SOLES"
                : "DOLARES AMERICANOS"
            }`,
            35,
            564,
            { width: 500, align: "center" }
          );

        // Bank accounts section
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

        // Bank accounts details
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

        // Leyenda de retención del IGV (informativa, no va en el XML SUNAT)
        const retencionIgv = Number(data.documentosCondiciones?.retencionIgv ?? 0);
        const retOffset = retencionIgv > 0 ? 26 : 0;
        if (retencionIgv > 0) {
          const simbolo = data.monedaCotizacion.value === "S" ? "S/" : "US$";
          const base = data.montoTotal;
          const monto = base * (retencionIgv / 100);
          const neto = base - monto;
          const leyenda = `Factura afecta a Retención del IGV : ${retencionIgv} %    Base descuento : ${simbolo} ${base.toFixed(2)}    Monto descuento : ${simbolo} ${monto.toFixed(2)}    Neto : ${simbolo} ${neto.toFixed(2)}`;
          doc.rect(28, 651, 550, 26).strokeColor("#000").stroke();
          doc.font("Arial");
          fitTextInBox(doc, leyenda, 32, 654, 542, 22, { fontSize: 9, align: "center" });
        }

        doc
          .font("Arial")
          .fontSize(10)
          .text("''GRACIAS POR SU PREFERENCIA''", 28, 660 + retOffset, {
            width: 550,
            align: "center",
          });

         // Agrega el QR al documento PDF
        doc.image(qrBuffer, 28, 660 + retOffset, {
          width: 60,  // ancho del QR en el PDF
          height: 60  // alto del QR en el PDF
        });

        doc
          .fontSize(8)
          .font("Helvetica")
          .text("Para visualizar el presente documento ingrese a: ", 130, 680 + retOffset, {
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
          .text("Representación impresa de la ", 120, 691 + retOffset, {
            continued: true,
          })
          .font("Helvetica-Bold")
          .text(titulo, { continued: true })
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

        // Final logos and text
        doc
          .font("ArialBlack")
          .fontSize(12)
          .text("SOFTWARE, HARDWARE Y NETWORKING", 28, 720 + retOffset, {
            width: 550,
            align: "center",
          });
        doc.image("public/img/pdf/marcas-pdf.png", 28, 740 + retOffset, { width: 550 });
      };

      // Add products with pagination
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

      // Última página con el detalle de todas las cuotas del crédito
      const addCronogramaPago = () => {
        doc.addPage();

        doc.image("public/logo-rusdata.png", 30, 30, { width: 340 });
        doc.rect(380, 30, 200, 60).strokeColor("#000").stroke();
        doc
          .fillColor("#000")
          .font("ArialBlack")
          .fontSize(10)
          .text("FACTURA ELECTRÓNICA", 380, 40, { width: 200, align: "center" });
        doc
          .font("Arial")
          .fontSize(14)
          .text(`Nº : ${data.documento.serie} - ${data.documento.numero}`, 380, 60, {
            width: 200,
            align: "center",
          });

        doc
          .font("ArialBlack")
          .fontSize(14)
          .text("CRONOGRAMA DE PAGOS", 28, 130, { width: 550, align: "center" });

        doc
          .font("Arial")
          .fontSize(10)
          .text(`Cliente : ${data.informacionCliente.nombre}`, 28, 158, { width: 550 })
          .text(`Forma de Pago : Crédito`, 28, 174, { width: 550 });

        const columnas = [
          { x: 28, width: 120, text: "Cuota" },
          { x: 148, width: 200, text: "Fecha de Vencimiento" },
          { x: 348, width: 230, text: "Monto" },
        ];

        const cabeceraY = 200;
        columnas.forEach((c) => {
          doc
            .rect(c.x, cabeceraY, c.width, 20)
            .strokeColor("#000")
            .stroke()
            .font("ArialBlack")
            .fontSize(10)
            .text(c.text, c.x, cabeceraY + 5, { width: c.width, align: "center" });
        });

        let y = cabeceraY + 20;
        cuotas.forEach((cuota: any, i: number) => {
          const valores = [
            nombreCuota(i),
            fechaCuota(cuota.fechaVencimiento),
            `${simboloMoneda} ${Number(cuota.monto).toFixed(2)}`,
          ];
          columnas.forEach((c, idx) => {
            doc
              .rect(c.x, y, c.width, 20)
              .strokeColor("#000")
              .stroke()
              .font("Arial")
              .fontSize(10)
              .text(valores[idx], c.x, y + 5, { width: c.width, align: "center" });
          });
          y += 20;
        });

        const totalCuotas = cuotas.reduce(
          (acc: number, c: any) => acc + Number(c.monto),
          0
        );
        doc
          .rect(28, y, 550, 20)
          .strokeColor("#000")
          .stroke()
          .font("ArialBlack")
          .fontSize(10)
          .text("TOTAL", 28, y + 5, { width: 320, align: "center" })
          .text(`${simboloMoneda} ${totalCuotas.toFixed(2)}`, 348, y + 5, {
            width: 230,
            align: "center",
          });

        doc.image("public/img/pdf/marcas-pdf.png", 28, 740, { width: 550 });
      };

      // Generate the PDF
      addProducts();
      if (cuotas.length > 0) addCronogramaPago();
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