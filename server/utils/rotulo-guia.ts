import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";
import { fechaDDMMYYYY } from "~~/server/utils/functions";
import { configuracionTienda } from "~~/server/dbModels";
import Ubigeo from "~~/server/dbModels/ubigeo";

// Rótulo A4 para pegar en el paquete de una guía de remisión. La plantilla se
// guarda en configuracion/rotulo-guia y el panel la edita (pages/panel/configuracion/rotulo-guia.vue).

export interface ElementoRotulo {
  id: string;
  tipo: "texto" | "imagen";
  x: number;
  y: number;
  w: number;
  h?: number; // texto: alto de la caja (centra verticalmente); imagen: alto máximo
  // texto
  label?: string;
  labelW?: number;
  labelBold?: boolean;
  valor?: string; // admite campos: "{cliente.nombre}"
  size?: number;
  bold?: boolean;
  color?: string;
  fondo?: string;
  radio?: number;
  align?: "left" | "center" | "right";
  ajustar?: boolean; // reduce la fuente para que el valor quepa en una línea
  mayus?: boolean;
  // imagen
  src?: string;
}

export interface PlantillaRotulo {
  orientacion: "landscape" | "portrait";
  elementos: ElementoRotulo[];
}

const motivos: Record<string, string> = {
  "01": "Venta", "02": "Compra", "04": "Traslado entre establecimientos", "05": "Consignación",
  "06": "Devolución", "08": "Importación", "09": "Exportación", "13": "Otros",
  "14": "Venta sujeta a confirmación", "18": "Traslado emisor itinerante CP", "19": "Traslado a zona primaria",
};

type Ctx = { d: any; g: any; t: any; llegada: any; partida: any };

// Campos disponibles para la plantilla. `documento` es lo que devolvió SUNAT;
// `dataGuiaRemision` es lo que se llenó en el formulario.
export const camposRotulo: { key: string; label: string; get: (c: Ctx) => any }[] = [
  { key: "cliente.nombre", label: "Cliente: nombre / razón social", get: (c) => c.d.informacionCliente?.nombre },
  { key: "cliente.documento", label: "Cliente: DNI / RUC", get: (c) => c.d.informacionCliente?.documento },
  { key: "cliente.tipoDocumento", label: "Cliente: tipo de documento", get: (c) => c.d.informacionCliente?.tipoDocumento?.nombre },
  { key: "cliente.contacto", label: "Cliente: contacto", get: (c) => c.d.informacionCliente?.contacto },
  { key: "cliente.telefono", label: "Cliente: teléfono", get: (c) => c.d.informacionCliente?.telefono },
  { key: "cliente.correo", label: "Cliente: correo", get: (c) => c.d.informacionCliente?.correo },
  { key: "cliente.direccion", label: "Cliente: dirección", get: (c) => c.d.informacionCliente?.direccion },
  { key: "cliente.referencia", label: "Cliente: referencia", get: (c) => c.d.informacionCliente?.referencia },
  { key: "receptor.nombre", label: "Receptor: nombre", get: (c) => c.g.receptor?.nombre },
  { key: "receptor.documento", label: "Receptor: documento", get: (c) => c.g.receptor?.documento },
  { key: "receptor.celular", label: "Receptor: celular", get: (c) => c.g.receptor?.celular },
  { key: "receptor.recojo", label: "Receptor: recojo (Agencia / A Domicilio)", get: (c) => c.g.receptor?.recojo || "Agencia" }, // mismo default que el formulario
  { key: "vendedor", label: "Vendedor (atendido por)", get: (c) => c.d.informacionCliente?.atencion },
  { key: "guia.serieNumero", label: "Guía: serie - número", get: (c) => c.d.documento && `${c.d.documento.serie}-${c.d.documento.numero}` },
  { key: "guia.fechaEmision", label: "Guía: fecha de emisión", get: (c) => c.d.documento?.fechaEmision && fechaDDMMYYYY(c.d.documento.fechaEmision) },
  { key: "guia.fechaTraslado", label: "Guía: fecha de traslado", get: (c) => {
    const f = c.d.documento?.fechaInicioTraslado ?? c.t.fechaTraslado;
    return f && fechaDDMMYYYY(f);
  } },
  { key: "guia.motivo", label: "Guía: motivo de traslado", get: (c) => motivos[c.d.documento?.motivoTraslado] ?? c.t.motivoTraslado?.label },
  { key: "guia.modalidad", label: "Guía: modalidad de transporte", get: (c) => {
    const m = c.d.documento?.modalidadTraslado;
    return m ? (m === "01" ? "Transporte Público" : "Transporte Privado") : c.t.modalidadTraslado;
  } },
  { key: "guia.peso", label: "Guía: peso bruto (KG)", get: (c) => c.d.documento?.pesoBrutoTotal ?? c.t.carga },
  { key: "guia.observaciones", label: "Guía: información adicional", get: (c) => c.d.documento?.adicional?.observaciones ?? c.t.informacionAdicional },
  { key: "guia.bultos", label: "Guía: cantidad total de ítems", get: (c) => (c.d.productosCotizacion ?? []).reduce((s: number, p: any) => s + Number(p.cantidad || 0), 0) },
  { key: "llegada.direccion", label: "Llegada: dirección", get: (c) => c.d.documento?.direccionLlegada ?? c.g.direccionLlegada },
  { key: "llegada.ubigeo", label: "Llegada: ubigeo", get: (c) => c.llegada.ubigeo },
  { key: "llegada.departamento", label: "Llegada: departamento", get: (c) => c.llegada.departamento },
  { key: "llegada.provincia", label: "Llegada: provincia", get: (c) => c.llegada.provincia },
  { key: "llegada.distrito", label: "Llegada: distrito", get: (c) => c.llegada.distrito },
  { key: "partida.direccion", label: "Partida: dirección", get: (c) => c.d.documento?.direccionPartida ?? c.g.direccionSalida },
  { key: "partida.ubigeo", label: "Partida: ubigeo", get: (c) => c.partida.ubigeo },
  { key: "partida.departamento", label: "Partida: departamento", get: (c) => c.partida.departamento },
  { key: "partida.provincia", label: "Partida: provincia", get: (c) => c.partida.provincia },
  { key: "partida.distrito", label: "Partida: distrito", get: (c) => c.partida.distrito },
  { key: "transportista.nombre", label: "Transportista: nombre / razón social", get: (c) => c.d.documento?.adicional?.denominacionTransportista ?? c.t.razonSocialTransportista },
  { key: "transportista.documento", label: "Transportista: RUC / DNI", get: (c) => c.d.documento?.adicional?.numeroRucTransportista ?? c.t.rucTransportista },
  { key: "transportista.placa", label: "Transportista: placa", get: (c) => c.d.documento?.adicional?.numeroPlacaVehiculo ?? c.t.placaTransportista },
  { key: "transportista.conductor", label: "Transportista: conductor", get: (c) => c.t.nombreChofer && `${c.t.nombreChofer} ${c.t.apellidoChofer ?? ""}`.trim() },
  { key: "transportista.licencia", label: "Transportista: licencia", get: (c) => c.d.documento?.adicional?.conductores?.[0]?.numeroLicenciaConductor ?? c.t.licenciaChofer },
];

const textoBase = { size: 15, labelW: 109, w: 403, x: 419, bold: true, ajustar: true, mayus: true };

export const plantillaRotuloDefault: PlantillaRotulo = {
  orientacion: "landscape",
  elementos: [
    { id: "remitente-titulo", tipo: "texto", x: 88, y: 30, w: 320, size: 15, bold: true, valor: "Remitente:" },
    { id: "remitente", tipo: "texto", x: 88, y: 47, w: 320, size: 15, valor: "Rusdata" },
    { id: "fragil", tipo: "texto", x: 425, y: 33, w: 341, h: 206, radio: 22, fondo: "#E3242B", color: "#FFFFFF", size: 84, bold: true, align: "center", valor: "FRAGIL" },
    { id: "destinatario-titulo", tipo: "texto", x: 419, y: 275, w: 400, size: 15, bold: true, valor: "Destinatario:" },
    { ...textoBase, id: "consignado", tipo: "texto", y: 298, label: "Consignado:", valor: "{cliente.nombre}" },
    { ...textoBase, id: "documento", tipo: "texto", y: 320, label: "Dni / Ruc:", valor: "{cliente.documento}" },
    { ...textoBase, id: "atencion", tipo: "texto", y: 342, label: "Atencion:", valor: "{cliente.contacto}" },
    { ...textoBase, id: "telefono", tipo: "texto", y: 364, label: "Telefono:", valor: "{cliente.telefono}" },
    { ...textoBase, id: "destino", tipo: "texto", y: 386, label: "Destino:", valor: "{llegada.provincia} - {llegada.distrito}" },
    { ...textoBase, id: "envio", tipo: "texto", y: 408, label: "Envio a:", valor: "AGENCIA / {transportista.nombre}" },
    { id: "logo", tipo: "imagen", x: 40, y: 480, w: 360, h: 60, src: "/logo-rusdata.png" },
    // ponytail: sin imagen de pictogramas en el repo; se sube desde el editor
    { id: "pictogramas", tipo: "imagen", x: 433, y: 463, w: 351, h: 84, src: "" },
  ],
};

export async function getPlantillaRotulo(): Promise<PlantillaRotulo> {
  const conf: any = await configuracionTienda.findOne({ nombre: "rotulo-guia" }).lean();
  return conf?.valores?.elementos ? conf.valores : plantillaRotuloDefault;
}

const nombresUbigeo = async (ubigeo: any) => {
  const u = String(ubigeo ?? "").padStart(6, "0");
  if (!/^\d{6}$/.test(u) || u === "000000") return {};
  const dep: any = await Ubigeo.findOne({ codigo: u.slice(0, 2) }).lean();
  const prov = dep?.provincias?.find((p: any) => p.codigo === u.slice(2, 4));
  const dist = prov?.distritos?.find((d: any) => d.ubigeo === u);
  return { ubigeo: u, departamento: dep?.nombre, provincia: prov?.nombre, distrito: dist?.nombre };
};

export async function valoresRotulo(d: any): Promise<Record<string, string>> {
  const g = d.dataGuiaRemision ?? {};
  const ctx: Ctx = {
    d, g, t: g.informacionTransportista ?? {},
    llegada: await nombresUbigeo(d.documento?.ubigeoLlegada ?? g.ubigeoLlegada?.ubigeo),
    partida: await nombresUbigeo(d.documento?.ubigeoPartida ?? g.ubigeoSalida?.ubigeo),
  };
  return Object.fromEntries(camposRotulo.map((c) => [c.key, String(c.get(ctx) ?? "")]));
}

// Sólo rutas dentro de public/ ("/img/..." o "/archivos/..." que vive en public/uploads)
export const rutaImagen = (src: string) => {
  const rel = src.startsWith("/archivos/") ? `uploads/${src.slice(10)}` : src.replace(/^\/+/, "");
  const base = path.resolve("public");
  const abs = path.resolve(base, rel);
  return abs.startsWith(base + path.sep) && fs.existsSync(abs) ? abs : null;
};

// valores = null => vista previa sin datos: se muestran los nombres de los campos
export function crearRotuloGuia(plantilla: PlantillaRotulo, valores: Record<string, string> | null) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: plantilla.orientacion ?? "landscape", margin: 0, info: { Title: "Rótulo Rusdata" } });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    for (const el of plantilla.elementos ?? []) {
      const x = Number(el.x) || 0, y = Number(el.y) || 0, w = Number(el.w) || 100, h = Number(el.h) || 0;

      if (el.tipo === "imagen") {
        const ruta = el.src && rutaImagen(el.src);
        if (!ruta) continue;
        try {
          doc.image(ruta, x, y, h ? { fit: [w, h], align: "center", valign: "center" } : { width: w });
        } catch (e) {
          console.error("Rótulo: imagen no soportada (usar PNG/JPG)", el.src);
        }
        continue;
      }

      if (el.fondo) doc.roundedRect(x, y, w, h || 20, Number(el.radio) || 0).fill(el.fondo);

      let valor = (el.valor ?? "").replace(/\{([\w.]+)\}/g, (_, k) => (valores ? valores[k] ?? "" : `{${k}}`));
      if (el.mayus) valor = valor.toUpperCase();
      const labelW = el.label ? Number(el.labelW) || 110 : 0;
      const opts = { width: w - labelW, align: el.align ?? "left" };
      const fuenteValor = el.bold ? "Helvetica-Bold" : "Helvetica";
      const size = Number(el.size) || 12;
      doc.font(fuenteValor).fontSize(size).fillColor(el.color || "#000000");

      // El ajuste sólo encoge el valor; el label mantiene su tamaño (mínimo 6pt, luego hace salto de línea)
      let sizeValor = size;
      if (el.ajustar && valor) {
        const ancho = Math.max(...valor.split("\n").map((l) => doc.widthOfString(l)));
        if (ancho > opts.width) sizeValor = Math.max(6, (size * opts.width * 0.98) / ancho);
      }

      let ty = y;
      if (h) ty += (h - doc.fontSize(sizeValor).heightOfString(valor || " ", opts)) / 2;

      if (el.label) doc.font(el.labelBold ? "Helvetica-Bold" : "Helvetica").fontSize(size).text(el.label, x, ty, { width: labelW });
      // baja el valor encogido para que comparta la línea base con el label
      doc.font(fuenteValor).fontSize(sizeValor).text(valor, x + labelW, ty + (size - sizeValor) * 0.72, opts);
    }

    doc.end();
  });
}
