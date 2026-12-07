import QRCode from "qrcode";
import PDFDocument from "pdfkit";
import { Buffer } from "buffer";
import {
  numeroATexto,
  fechaDDMMYYYY,
  fechaYYYYMMDD,
  cleanText,
  renderProductosPaginado
} from "~~/server/utils/functions";

//* CUADRO PARA TEST: doc.rect(90, 216, 210, 16).fillColor("#cccccc").fill().fillColor("#000").fill();

const motivoTraslado = [
  { value: "01", label: "Venta" },
  { value: "02", label: "Compra" },
  { value: "04", label: "Traslado entre establecimientos de la misma empresa" },
  { value: "05", label: "Consignación" },
  { value: "06", label: "Devolución" },
  { value: "08", label: "Importación" },
  { value: "09", label: "Exportación" },
  { value: "13", label: "Otros" },
  { value: "14", label: "Venta sujeta a confirmación del comprador" },
  { value: "18", label: "Traslado emisor itinerante CP" },
  { value: "19", label: "Traslado a zona primaria" },
];

export async function crearGuiaRemision(data: any) {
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

      // Genera el QR como una imagen PNG en base64
      const qrBuffer = await QRCode.toBuffer(
        `${data.documento.idEmisor}|${data.documento.codigoComprobante}|${
          data.documento.serie
        }|${data.documento.numero}|${data.documento.montoTotalImpuestos}|${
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

      const motivoTrasladoLabel = motivoTraslado.find((motivo) => {
        return motivo.value === data.documento.motivoTraslado;
      });

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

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
        doc.rect(380, 30, 200, 82).strokeColor("#000").stroke();

        doc
          .fillColor("#000")
          .font("Arial")
          .fontSize(16)
          .text("Rusdata", 380, 38, { width: 200, align: "center" });

        doc
          .font("ArialBlack")
          .fontSize(10)
          .text("GUÍA REMITENTE ELECTRÓNICA", 380, 66, {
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

        //* Fecha de Emisión / Fecha de traslado
        doc.rect(28, 130, 550, 14).strokeColor("#000").stroke();
        doc
          .rect(303, 131, 1, 12)
          .fillColor("#cccccc")
          .fill()
          .fillColor("#000")
          .fill();
        doc.fontSize(8);
        doc
          .text("Fecha de Emisión : ", 75, 132, { continued: true })
          .text(fechaDDMMYYYY(data.documento.fechaEmision));
        doc
          .text("Fecha de Traslado : ", 378, 132, { continued: true })
          .text(fechaDDMMYYYY(data.documento.fechaInicioTraslado));

        //* Destinatario
        doc.rect(28, 148, 550, 50).strokeColor("#000").stroke();
        doc.font("Helvetica-Bold").fontSize(8);
        doc.text("DESTINATARIO: ", 36, 153, { align: "center" });
        doc.font("Helvetica").fontSize(8);
        doc
          .text("Señor(es) : ", 36, 161, { continued: true })
          .text(data.informacionCliente.nombre);
        doc
          .text("R.U.C. : ", 36, 173, { continued: true })
          .text(data.documento.idReceptor);
        doc
          .text("Dirección : ", 36, 185, { continued: true })
          .text(data.documento.direccionLlegada);

        //* Punto de partida / Llegada
        doc.rect(28, 202, 550, 47).strokeColor("#000").stroke();
        doc
          .rect(303, 203, 1, 45)
          .fillColor("#cccccc")
          .fill()
          .fillColor("#000")
          .fill();
        doc.font("Helvetica-Bold").fontSize(8);
        doc.text("PUNTO DE SALIDA", 36, 208, { width: 259, align: "center" });
        doc.text("PUNTO DE LLEGADA", 311, 208, { width: 259, align: "center" });
        doc.font("Helvetica").fontSize(8);
        doc
          .text("Dirección", 36, 220)
          .text(":", 86, 220)
          .text(data.documento.direccionPartida, 90, 220, { width: 210 });
        doc
          .text("Ubigeo", 36, 238)
          .text(":", 86, 238)
          .text(data.documento.ubigeoPartida, 90, 238, { width: 210 });
        doc
          .text("Dirección", 311, 220)
          .text(":", 361, 220)
          .text(data.documento.direccionLlegada, 365, 220, { width: 210 });
        doc
          .text("Ubigeo", 311, 238)
          .text(":", 361, 238)
          .text(data.documento.ubigeoLlegada, 365, 238, { width: 210 });

        //* Datos de Traslado / Transporte
        doc.rect(28, 253, 550, 76).strokeColor("#000").stroke();
        doc
          .rect(303, 254, 1, 74)
          .fillColor("#cccccc")
          .fill()
          .fillColor("#000")
          .fill();
        doc.font("Helvetica-Bold").fontSize(8);
        doc.text("DATOS DEL TRASLADO", 36, 259, {
          width: 259,
          align: "center",
        });
        doc.text("DATOS DEL TRANSPORTE", 311, 259, {
          width: 259,
          align: "center",
        });
        doc.font("Helvetica").fontSize(8);
        doc
          .text("Motivo de Traslado : ", 36, 268)
          .text(motivoTrasladoLabel?.label.toUpperCase() || "", 110, 268, {
            width: 180,
          });
        doc
          .text("Peso bruto total(KG) : ", 36, 280)
          .text(data.documento.pesoBrutoTotal || "", 118, 280, { width: 180 });
        doc
          .text("Información Adicional : ", 36, 292)
          .text(data.documento.adicional.observaciones || "", 118, 292, {
            width: 180,
          });
        doc
          .text("Modalidad del Transporte : ", 311, 268)
          .text(
            data.documento.modalidadTraslado === "01"
              ? "Transporte Publico"
              : "Transporte Privado",
            406,
            268,
            { width: 180 }
          );
        doc
          .text("Transportista : ", 311, 280)
          .text(
            data.documento.adicional.denominacionTransportista || "",
            365,
            280,
            { width: 180 }
          );
        doc
          .text("R.U.C. : ", 311, 292)
          .text(data.documento.adicional.numeroRucTransportista || "", 341, 292, {
            width: 180,
          });
        doc
          .text("Num. Placa : ", 311, 304)
          .text(data.documento.adicional.numeroPlacaVehiculo || "", 359, 304, {
            width: 180,
          });
        doc
          .text("Num. de circulación : ", 311, 316)
          .text(data.documento.adicional.conductores !== undefined ? data.documento.adicional.conductores[0].numeroLicenciaConductor : "", 390, 316, {
            width: 180,
          });

        // Products Table Header
        const tableHeaderY = 333;
        const tableHeaders = [
          { x: 28, width: 40, text: "Nº" },
          { x: 68, width: 80, text: "CÓN" },
          { x: 148, width: 40, text: "CANT." },
          { x: 188, width: 50, text: "U/M." },
          { x: 238, width: 340, text: "DESCRIPCIÓN" },
        ];

        tableHeaders.forEach((header) => {
          doc
            .rect(header.x, tableHeaderY, header.width, 20)
            .strokeColor("#000")
            .stroke()
            .font("Helvetica-Bold")
            .text(header.text, header.x, tableHeaderY + 4, {
              width: header.width,
              align: "center",
            });
        });

        // Products container
        doc.rect(28, 333, 550, 320).strokeColor("#000").stroke();

        // Footer sections
        addFooter();
      };

      const addFooter = () => {
        doc
          .font("Arial")
          .fontSize(10)
          .text("''GRACIAS POR SU PREFERENCIA''", 28, 660, {
            width: 550,
            align: "center",
          });

        // Agrega el QR al documento PDF
        doc.image(qrBuffer, 28, 660, {
          width: 60, // ancho del QR en el PDF
          height: 60, // alto del QR en el PDF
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

        // Final logos and text
        doc
          .font("ArialBlack")
          .fontSize(12)
          .text("SOFTWARE, HARDWARE Y NETWORKING", 28, 720, {
            width: 550,
            align: "center",
          });
        doc.image("public/img/pdf/marcas-pdf.png", 28, 740, { width: 550 });
      };

      // Add products with pagination
      const addProducts = () => {
        renderProductosPaginado(doc, data.documento.items, {
          // El contenedor va de 333 a 653; la cabecera ocupa los primeros 27px
          startY: 360,
          endY: 649,
          font: "Helvetica",
          nuevaPagina: addPageTemplate,
          columnas: [
            { x: 28, width: 40, align: "center", wrap: false, valor: (_p: any, i: number) => (i + 1).toString() },
            { x: 68, width: 80, align: "center", valor: (p: any) => cleanText(p.codigoItem) },
            { x: 148, width: 40, align: "center", wrap: false, valor: (p: any) => p.cantidad.toString() },
            { x: 188, width: 50, align: "center", wrap: false, valor: (p: any) => p.unidadMedidaHuman },
            { x: 238, width: 340, align: "left", valor: (p: any) => cleanText(p.descripcion) },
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