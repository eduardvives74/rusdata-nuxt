import PDFDocument from "pdfkit";
import { Buffer } from "buffer";
import {
  numeroATexto,
  fechaDDMMYYYY,
  cleanText,
  fitTextInBox,
  renderProductosPaginado,
} from "~~/server/utils/functions";

export async function crearOrdenDeCompra(data: any) {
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
        doc.rect(380, 30, 200, 110).strokeColor("#cccccc").stroke();

        doc
          .fillColor("#000")
          .font("Arial")
          .fontSize(16)
          .text("Rusdata", 380, 38, { width: 200, align: "center" });

        doc.fontSize(16).text("ORDEN DE COMPRA", 380, 66, {
          width: 200,
          align: "center",
        });

        doc
          .fontSize(16)
          .text("APROBADA", 380, 90, { width: 200, align: "center" });

        doc
          .fontSize(16)
          .text(
            data.documento
              ? `${data.documento.serie} - ${data.documento.numero
                  .toString()
                  .padStart(8, "0")}`
              : "",
            380,
            114,
            { width: 200, align: "center" }
          );

        // Client Information
        doc.fontSize(10);
        doc.text("Señor(es) :", 36, 138);
        // doc.text(data.informacionCliente.nombre, 90, 138, { width: 490 });
        fitTextInBox(doc, data.informacionCliente.nombre, 90, 138, 280, 16, {
          fontSize: 9,
          align: "left",
        });
        doc.fontSize(10);
        doc.font("Arial").text("Dirección :", 36, 153);
        // doc.text(data.informacionCliente.direccion, 90, 153, { width: 540 });
        fitTextInBox(doc, data.informacionCliente.direccion, 90, 153, 490, 16, {
          fontSize: 9,
          align: "left",
        });
        doc.text("R.U.C. :", 36, 168);
        // doc.text(data.informacionCliente.documento, 90, 168, { width: 280 });
        fitTextInBox(doc, data.informacionCliente.documento, 90, 168, 490, 16, {
          fontSize: 9,
          align: "left",
        });
        doc.text("Contacto :", 36, 182);
        // doc.text(data.informacionCliente.documento, 90, 168, { width: 280 });
        fitTextInBox(doc, data.informacionCliente.contacto, 90, 182, 270, 16, {
          fontSize: 9,
          align: "left",
        });
        doc.text("Atención :", 378, 182);
        fitTextInBox(doc, data.informacionCliente.atencion, 416, 182, 150, 16, {
          fontSize: 9,
          align: "left",
        });

        doc.text("Correo :", 36, 196);
        // doc.text(data.informacionCliente.documento, 90, 168, { width: 280 });
        fitTextInBox(doc, data.informacionCliente.correo, 90, 196, 270, 16, {
          fontSize: 9,
          align: "left",
        });

        //
        doc
          .rect(28, 216, 109.2, 16)
          .rect(138.2, 216, 109.2, 16)
          .rect(248.4, 216, 109.2, 16)
          .rect(358.6, 216, 109.2, 16)
          .rect(468.8, 216, 109.2, 16)
          .fill("#cccccc");

        doc
          .rect(28, 232, 109.2, 32)
          .rect(138.2, 232, 109.2, 32)
          .rect(248.4, 232, 109.2, 32)
          .rect(358.6, 232, 109.2, 32)
          .rect(468.8, 232, 109.2, 32)
          .stroke("#cccccc");

        doc.fill("#000");
        doc.text("Fecha Emisión", 28, 218, { width: 109.2, align: "center" });
        doc.text(fechaDDMMYYYY(data.createdAt), 28, 238, {
          width: 109.2,
          align: "center",
        });
        doc.text("Fecha de Entrega", 138.2, 218, { width: 109.2, align: "center" });
        doc.text(
          data.datosOrdenCompra.fechaEntrega
            ? fechaDDMMYYYY(data.datosOrdenCompra.fechaEntrega)
            : "",
          138.2,
          238,
          { width: 109.2, align: "center" }
        );
        doc.text("Moneda", 248.4, 218, { width: 109.2, align: "center" });
        doc.text(
          data.monedaCotizacion.value === "$" ? "DOLARES" : "SOLES",
          248.4,
          238,
          { width: 109.2, align: "center" }
        );
        doc.text("Forma de Pago", 358.6, 218, {
          width: 109.2,
          align: "center",
        });
        fitTextInBox(
          doc,
          data.datosOrdenCompra.formaPago || "",
          358.6,
          238,
          109.2,
          32,
          {
            fontSize: 9,
            align: "center",
          }
        );
        doc.text("Observacion", 468.8, 218, { width: 109.2, align: "center" });
        fitTextInBox(
          doc,
          data.datosOrdenCompra.observacion || "",
          468.8,
          238,
          109.2,
          32,
          {
            fontSize: 9,
            align: "center",
          }
        );

        // Products Table Header
        const tableHeaderY = 270;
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
            .fill("#cccccc")
            .stroke("#cccccc")
            .fill("#000")
            .text(header.text, header.x, tableHeaderY + 4, {
              width: header.width,
              align: "center",
            });
        });

        // Products container
        doc.rect(28, 270, 550, 164).strokeColor("#cccccc").stroke();
        doc.fill("#000");

        // Footer sections
        addFooter();
      };

      const addFooter = () => {
        // Informacion Adicional
        doc.rect(28, 440, 275, 50).strokeColor("#cccccc").stroke();
        //Total Text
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
            446,
            { width: 275, align: "center" }
          );

        // Totals section
        doc.rect(303, 440, 275, 50).strokeColor("#cccccc").stroke();

        const totalsData = [
          { label: "Venta Gravada", value: data.subTotal.toFixed(2) },
          { label: "Total I.G.V.", value: data.IGV.toFixed(2) },
          {
            label: "Total Precio de Venta",
            value: data.montoTotal.toFixed(2),
          },
        ];

        totalsData.forEach((item, index) => {
          const y = 444 + index * 16;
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

        //BOX FACTURACION
        doc.rect(28, 500, 275, 180).strokeColor("#cccccc").stroke();
        doc.rect(303, 500, 275, 180).strokeColor("#cccccc").stroke();

        doc
        .rect(38, 510, 200, 16)
        .rect(38, 576, 200, 16)
        .rect(38, 620, 200, 16)
        .fill("#cccccc");
        doc.fill("#000");
        doc.text("FACTURAR A NOMBRE DE:", 42, 513, {
          width: 196,
          align: "left",
        });
        doc.text("LUGAR DE ENTREGA DE MERCADERÍA", 42, 579, {
          width: 196,
          align: "left",
        });
        doc.text("ENVIO DE FACTURA ELECTRONICA", 42, 623, {
          width: 196,
          align: "left",
        });
        fitTextInBox(
          doc,
          data.datosOrdenCompra.facturarNombreDe || "",
          42,
          530,
          220,
          14,
          {
            fontSize: 9,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          `RUC N° ${data.datosOrdenCompra.rucFacturacion}` || "",
          42,
          542,
          220,
          14,
          {
            fontSize: 9,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          data.datosOrdenCompra.direccionFacturacion || "",
          42,
          554,
          220,
          14,
          {
            fontSize: 9,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          data.datosOrdenCompra.lugarEntregaMercaderia || "",
          42,
          598,
          220,
          14,
          {
            fontSize: 9,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          data.datosOrdenCompra.correoEnvioFactura || "",
          42,
          644,
          220,
          14,
          {
            fontSize: 9,
            align: "left",
          }
        );
        
        // NOTA
        fitTextInBox(
          doc,
          "NOTA:",
          325,
          525,
          220,
          14,
          {
            fontSize: 9,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          "Se recepcionará el material previa entrega del Certificado de Calidad",
          325,
          538,
          200,
          26,
          {
            fontSize: 10,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          "Sin otro particular, quedamos de ustedes.",
          325,
          564,
          200,
          32,
          {
            fontSize: 10,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          "Atentamente,",
          325,
          594,
          200,
          32,
          {
            fontSize: 10,
            align: "left",
          }
        );
        fitTextInBox(
          doc,
          "-------------------------",
          325,
          634,
          200,
          32,
          {
            fontSize: 10,
            align: "right",
          }
        );

        doc.text(
          "Rusdata",
          20,
          800,
          { width: 560, align: "center" }
        );
      };

      // Add products with pagination
      const addProducts = () => {
        renderProductosPaginado(doc, data.productosCotizacion, {
          // El contenedor va de 270 a 434; la cabecera ocupa los primeros 30px
          startY: 300,
          endY: 430,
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
