import PDFDocument from "pdfkit";
import { Buffer } from "buffer";
import { numeroATexto, cleanText, fitTextInBox, renderProductosPaginado } from "~~/server/utils/functions";
import { rutaImagen } from "~~/server/utils/rotulo-guia";

export async function crearCotizacion(data: any) {
  return new Promise<Buffer>((resolve, reject) => {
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

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      // Register fonts
      doc.registerFont("Arial", "public/fonts/arial.ttf");
      doc.registerFont("ArialBlack", "public/fonts/ariblk.ttf");

      // Las cotizaciones antiguas no tienen el campo: se muestran con imagen.
      const conImagen = data.documentosCondiciones?.mostrarImagenes !== false;

      // Columnas de la tabla de productos (suman 550 de ancho, desde x=28).
      let siguienteX = 28;
      const columnas = [
        conImagen && { titulo: "Imagen", ancho: 65, altoImagen: 50, valor: () => "", imagen: (p: any) => (p.imagenPrincipal?.url ? rutaImagen(p.imagenPrincipal.url) : null) },
        { titulo: "Código", ancho: conImagen ? 65 : 80, align: "center", valor: (p: any) => cleanText(p.sku ?? "") },
        { titulo: "Descripción Producto", ancho: conImagen ? 210 : 250, align: "left", valor: (p: any) => cleanText(p.nombre) },
        { titulo: "Cant.", ancho: 40, align: "center", wrap: false, valor: (p: any) => p.cantidad.toString() },
        { titulo: "Precio Unitario", ancho: conImagen ? 85 : 90, align: "center", wrap: false, valor: (p: any) => parseFloat(p.precio_unitario).toFixed(2) },
        { titulo: "Importe Total", ancho: conImagen ? 85 : 90, align: "center", wrap: false, valor: (p: any) => (p.cantidad * p.precio_unitario).toFixed(2) },
      ]
        .filter(Boolean)
        .map((c: any) => {
          const celdaX = siguienteX;
          siguienteX += c.ancho;
          // x/width con 5px de margen interno son los que usa renderProductosPaginado
          return { ...c, celdaX, x: celdaX + 5, width: c.ancho - 10 };
        });

      // Function to add page template
      const addPageTemplate = () => {
        // Header
        doc.image("public/logo-rusdata.png", 30, 15, { width: 300 });

        // Company Info
        doc
          .fillColor("#000")
          .font("Arial")
          .fontSize(6)
          .text("Rusdata", 30, 70, { width: 200, align: "center" })
          .text("", 30, 78, {
            width: 200,
            align: "center",
          });

        // Contact Icons & Info
        doc.image("public/img/iconos/email.png", 60, 86, { width: 6 });
        doc.font("Arial").fontSize(6).text("", 70, 86);

        doc.image("public/img/iconos/web.png", 148, 86, { width: 6 });
        doc.text("", 158, 86);

        doc.image("public/img/iconos/whatsapp.png", 60, 94, { width: 6 });
        doc.text("", 70, 94);

        doc.image("public/img/iconos/facebook.png", 110, 94, { width: 6 });
        doc.text("Rusdata", 120, 94);

        doc.image("public/img/iconos/instagram.png", 148, 94, { width: 6 });
        doc.text("", 158, 94);

        // RUC Box
        doc.rect(380, 15, 200, 72).strokeColor("#cccccc").stroke();
        doc.rect(380, 39, 200, 24).fillColor("#cccccc").fill();

        doc
          .fillColor("#000")
          .font("Arial")
          .fontSize(14)
          .text("", 380, 23, { width: 200, align: "center" });

        doc
          .font("ArialBlack")
          .text(
            data.documento
              ? data.documento.tipoComprobantePolite.toUpperCase()
              : "PROFORMA",
            380,
            41,
            { width: 200, align: "center" }
          );

        doc
          .font("Arial")
          .text(
            data.documento
              ? `${data.documento.serie} - ${data.documento.numero}`
              : "PF00 - 8456",
            380,
            68,
            { width: 200, align: "center" }
          );

        // Client Information
        doc.fontSize(9);
        doc.text("Señor(es):", 28, 110);
        fitTextInBox(doc, data.informacionCliente.nombre, 78, 110, 280, 18, { fontSize: 9, align: "left" });
        doc.text("Vendedor:", 378, 110);
        fitTextInBox(doc, data.informacionCliente.atencion || "Rusdata", 430, 110, 150, 18, { fontSize: 9, align: "left" });

        doc.text("Dirección:", 28, 128);
        fitTextInBox(doc, data.informacionCliente.direccion, 78, 128, 280, 22, { fontSize: 9, align: "left" });
        doc.text("Atención:", 378, 128);
        fitTextInBox(doc, data.informacionCliente.contacto, 430, 128, 150, 22, { fontSize: 9, align: "left" });

        doc.text(`${data.informacionCliente.tipoDocumento.nombre}:`, 28, 152);
        doc.text(data.informacionCliente.documento, 78, 152, { width: 280 });
        doc.text("Teléfono:", 378, 152);
        doc.text(data.informacionCliente.telefono, 430, 152, { width: 150 });

        // YYYY-MM-DD -> DD / MM / YYYY
        const fecha = String(data.documentosCondiciones.fechaEmision ?? "").substring(0, 10).split("-").reverse().join(" / ");
        doc.text(`Fecha Emisión:  ${fecha}`, 28, 168);

        // Document Details Headers
        const docDetailsY = 186;
        const headers = [
          { x: 28, text: "Validez de la Oferta" },
          { x: 138, text: "Moneda" },
          { x: 248, text: "Condición de Pago" },
          { x: 358, text: "Plazo de la Entrega" },
          { x: 468, text: "Garantia" },
        ];

        headers.forEach((header) => {
          doc
            .rect(header.x, docDetailsY, 110, 18)
            .fillColor("#cccccc")
            .fill()
            .fillColor("#000")
            .font("ArialBlack")
            .fontSize(8)
            .text(header.text, header.x, docDetailsY + 4, {
              width: 110,
              align: "center",
            });
        });

        // Document Details Values
        const valuesY = 204;
        const values = [
          { x: 28, text: data.documentosCondiciones.validesOferta },
          {
            x: 138,
            text: data.monedaCotizacion.value === "S" ? "SOLES" : "DOLARES",
          },
          { x: 248, text: data.documentosCondiciones.condicion },
          { x: 358, text: data.documentosCondiciones.plazoEntrega },
          { x: 468, text: data.documentosCondiciones.garantia },
        ];

        doc.font("Arial");
        values.forEach((value) => {
          doc.rect(value.x, valuesY, 110, 18).strokeColor("#cccccc").stroke();
          fitTextInBox(doc, value.text || "", value.x + 2, valuesY + 5, 106, 12, { fontSize: 9, align: "center" });
        });

        // Respuesta a Garantia
        doc.rect(28, 227, 550, 16).strokeColor("#cccccc").stroke();
        doc
          .font("Arial")
          .fontSize(9)
          .text(
            `Respuesta a Garantía: ${data.documentosCondiciones.vigenciaCotizacion ?? ""}`,
            28,
            231,
            { width: 550, align: "center" }
          );

        // Products Table Header
        const tableHeaderY = 248;
        columnas.forEach((c: any) => {
          doc
            .rect(c.celdaX, tableHeaderY, c.ancho, 20)
            .fillColor("#cccccc")
            .fill()
            .fillColor("#000")
            .font("ArialBlack")
            .fontSize(8)
            .text(c.titulo, c.celdaX, tableHeaderY + 6, {
              width: c.ancho,
              align: "center",
            });
        });

        // Products container
        doc.rect(28, 268, 550, 272).strokeColor("#cccccc").stroke();

        // Footer sections
        addFooter();
      };

      const addFooter = () => {
        // Amount in words
        doc.rect(28, 545, 275, 50).strokeColor("#cccccc").stroke();
        doc
          .font("Arial")
          .fontSize(7)
          .text(
            `SON: ${numeroATexto(data.montoTotal)} ${
              data.monedaCotizacion.value === "S"
                ? "SOLES"
                : "DOLARES AMERICANOS"
            }`,
            35,
            555,
            { width: 260, align: "center" }
          );

        // Totals section
        doc.rect(303, 545, 275, 50).strokeColor("#cccccc").stroke();

        const totalsData = [
          { label: "Venta Gravada", value: data.subTotal.toFixed(2) },
          { label: "Total I.G.V.", value: data.IGV.toFixed(2) },
          {
            label: "Total Precio de Venta",
            value: data.montoTotal.toFixed(2),
          },
        ];

        totalsData.forEach((item, index) => {
          const y = 550 + index * 16;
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

        // Bank information
        doc.rect(28, 600, 550, 30).strokeColor("#cccccc").stroke();
        doc
          .fontSize(7)
          .text(
            "LA CANCELACIÓN DEL PRESENTE COMPROBANTE DE PAGO DEBERÁ EFECTUARSE\n" +
              "MEDIANTE TRANSFERENCIA O DEPOSITO A LAS CUENTAS DE BANCO",
            40,
            608,
            { width: 500, align: "center" }
          );

        // Commercial conditions
        doc.rect(28, 630, 275, 100).strokeColor("#cccccc").stroke();
        doc
          .fontSize(7)
          .text("CONDICIONES COMERCIALES:", 38, 636);
        doc
          .fontSize(6)
          .text(
            [
              "Precio Unitario incluye IGV.",
              "Para procesar su pedido es previo abono.",
              "Sujeto a variación Precio y Stock varía de forma diaria.",
              "La cotización realizada no separa el stock en inventario.",
              "Se entrega la mercadería según cotización aprobada.",
              "No se aceptan cambios o devoluciones que no sean por fallas de fabricación.",
              "Precio no incluye el costo de servicio de instalación de equipos o componentes.",
              "Entrega de Nota de Crédito, si no tenemos el producto en stock",
              "La garantía cubre defectos de fabricación, no incluye el desgaste de partes por uso normal del equipo, daños ocasionados por la manipulación de terceros o uso fuera de las especificaciones del fabricante, accidentes, violentamiento, mal uso, etc.",
            ].map((c) => `* ${c}`).join("\n"),
            38,
            645,
            { width: 260 }
          );

        // Bank accounts section
        doc.rect(303, 630, 275, 100).strokeColor("#cccccc").stroke();
        doc.image("public/img/pdf/bbva.png", 425, 633, { width: 40 });

        // Bank accounts header
        doc
          .rect(303, 650, 275, 15)
          .fillColor("#cccccc")
          .fill()
          .fillColor("#000")
          .font("ArialBlack")
          .fontSize(8);

        const bankHeaders = [
          { x: 305, text: "Moneda", width: 50 },
          { x: 362, text: "Número de Cuenta", width: 100 },
          { x: 462, text: "Código Interbancario", width: 100 },
        ];

        bankHeaders.forEach((header) => {
          doc.text(header.text, header.x, 651, {
            width: header.width,
            align: "center",
          });
        });

        // Bank accounts details
        const accounts = [
          {
            currency: "soles",
            account: "001101640100079081",
            cci: "011164-00010007908114",
          },
          {
            currency: "dolares",
            account: "001101640100079103",
            cci: "011164-00010007910316",
          },
        ];

        accounts.forEach((account, index) => {
          const y = 670 + index * 13;
          doc
            .font("Arial")
            .fontSize(9)
            .text(account.currency, 303, y, { width: 50, align: "center" })
            .text(account.account, 360, y, { width: 100, align: "center" })
            .text(account.cci, 460, y, { width: 105, align: "center" });
        });

        // Payment methods
        doc
          .font("ArialBlack")
          .text("Aquí aceptamos todas las tarjetas", 303, 693, {
            width: 275,
            align: "center",
          });

        // Payment logos
        doc
          .image("public/img/pdf/visa.png", 365, 710, { width: 40 })
          .image("public/img/pdf/mastercard.png", 405, 710, { width: 20 })
          .image("public/img/pdf/americanexpress.png", 430, 696, {
            width: 40,
          })
          .image("public/img/pdf/dinersclub.png", 475, 710, { width: 40 });

        // Final logos and text
        doc.image("public/img/pdf/marcas-pdf.png", 42, 730, { width: 530 });

        doc
          .font("ArialBlack")
          .fontSize(9)
          .text("SOFTWARE, HARDWARE Y NETWORKING", 28, 802, {
            width: 550,
            align: "center",
          })
          .text("''GRACIAS POR SU PREFERENCIA''", 28, 812, {
            width: 550,
            align: "center",
          });
      };

      // Add products with pagination
      const addProducts = () => {
        renderProductosPaginado(doc, data.productosCotizacion, {
          // El contenedor va de 268 a 540
          startY: 276,
          endY: 536,
          nuevaPagina: addPageTemplate,
          columnas,
        });
      };

      // Generate the PDF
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
