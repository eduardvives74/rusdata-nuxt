import nodemailer from "nodemailer";
import { Cotizaciones as cotizacionesDB } from "~~/server/dbModels";
import { crearCotizacion } from "./cotizacion/index";
import { crearFactura } from "./factura/index";
import { crearBoleta } from "./boleta/index";
import { crearGuiaRemision } from "./guia-remision/index";
import { crearOrdenDeCompra } from "./orden-de-compra/index";
import { crearNotaDeVenta } from "./nota-de-venta/index";

const config = useRuntimeConfig();

const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: parseInt(config.SMTP_PORT || "587"),
  secure: config.SMTP_SECURE === "true",
  requireTLS: false,
  auth: {
    user: config.SMTP_USER,
    pass: config.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const cotizacionID: any = query.id ? query.id : 1;
    const enviarMail: any = query.mail == "false" ? false : true;

    let data: any = await cotizacionesDB.findOne({ _id: cotizacionID });

    if (!data) {
      return {
        error: true,
        message: "Cotización no encontrada",
      };
    }

    const docname = data.documento
      ? `${data.documento.serie}-${data.documento.numero}`
      : "documento";

    const recipientEmail = data.informacionCliente.correo.toLowerCase();
    const subject = `${data.documentosCondiciones.documento} ${docname} - Rusdata`;
    const emailBody = "";

    let pdfBuffer: any = "";

    switch (data.documentosCondiciones.documento) {
      case "FACTURA":
      case "NOTA DE CREDITO":
        pdfBuffer = await crearFactura(data);
        break;
      case "BOLETA ELECTRONICA":
        pdfBuffer = await crearBoleta(data);
        break;
      case "NOTA DE VENTA":
        pdfBuffer = await crearNotaDeVenta(data);
        break;
      case "GUIA DE REMISION ELECTRONICA":
        pdfBuffer = await crearGuiaRemision(data);
        break;
      case "ORDEN DE COMPRA":
        pdfBuffer = await crearOrdenDeCompra(data);
        break;
      default:
        pdfBuffer = await crearCotizacion(data);
        break;
    }

    if (pdfBuffer.error) {
      event.res.statusCode = 500;
      return {
        code: "ERROR",
        message: "Algo ha salido mal.",
      };
    }

    if (enviarMail) {
      await transporter
        .sendMail({
          from: config.SMTP_FROM,
          to: recipientEmail,
          subject: subject,
          text: emailBody,
          attachments: [
            {
              filename: docname + ".pdf",
              content: pdfBuffer,
              contentType: "application/pdf",
            },
          ],
        })
        .catch((error) => {
          setHeaders(event, {
            "Content-Type": "application/pdf",
            "Content-Disposition": "attachment; filename=" + docname + ".pdf",
            "Content-Length": pdfBuffer.length,
          });
          return pdfBuffer;
        });
    }

    setHeaders(event, {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=" + docname + ".pdf",
      "Content-Length": pdfBuffer.length,
    });

    return pdfBuffer;
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});
