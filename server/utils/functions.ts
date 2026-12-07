function addNumberToEnd(str : String) {
  // Check if the last character is a number
  const lastChar = str.charAt(str.length - 1);
  const lastCharIsNumber = !isNaN(parseInt(lastChar));

  if (lastCharIsNumber) {
      // If the last character is a number, extract it, increment by 1, and append it to the string
      const lastNumber = parseInt(lastChar);
      const incrementedNumber = lastNumber + 1;
      const newStr = `${str.slice(0, -1)}${incrementedNumber}`;
      return newStr;
  } else {
      // If the last character is not a number, simply append '1' to the string
      return `${str}-1`;
  }
}

const slugConverter = (slug : String) => {
  slug = slug.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  slug = slug.replace(/^\s+|\s+$/gm, "");
  slug = slug.replace(/[^-A-Za-z0-9]+/g, "-").toLowerCase();
  return slug;
}


const removeDuplicates = (originalArray : any, prop : any) => {
  const newArray = [];
  const lookupObject : any = {};
  for(const i in originalArray) {
     lookupObject[originalArray[i][prop]] = originalArray[i];
  }
  for(const i in lookupObject) {
      newArray.push(lookupObject[i]);
  }
  return newArray;
}

const codigosFormasDePago = {
  "codigos": [
    "001",
    "002",
    "003",
    "004",
    "005",
    "006",
    "007",
    "008",
    "009",
    "010",
    "011",
    "012",
    "013",
    "101",
    "102",
    "103",
    "104",
    "105",
    "106",
    "107",
    "108",
    "999"
  ],
  "human": {
    "101": "Transferencia - Comercio Exterior",
    "102": "Cheques bancarios - Comercio Exterior",
    "103": "Orden de Pago - Comercio Exterior",
    "104": "Orden de pago documentario - Comercio exterior",
    "105": "Remesa Simple - Comercio Exterior",
    "106": "Remesa Documentaria - Comercio Exterior",
    "107": "Carta de crédito simple - Comercio Exterior",
    "108": "Carta de crédito documentario - Comercio Exterior",
    "999": "Otros medios de pago",
    "001": "Depósito en cuenta",
    "002": "Giro",
    "003": "Transferencia de fondos",
    "004": "Orden de pago",
    "005": "Tarjeta de débito",
    "006": "Tarjeta de Crédito emitida en Perú",
    "007": "Cheques No Negociables",
    "008": "Efectivo ventas menores",
    "009": "Efectivo demás casos",
    "010": "Medios de Pago de comercio exterior",
    "011": "Documentos emitidos por EDPYMES y Cooperativas",
    "012": "Tarjeta de crédito emitida en el país o en el exterior por una empresa no perteneciente al sistema financiero",
    "013": "Tarjeta de Crédito del exterior"
  }
}

function numeroATexto(numero : Number) {
  const unidades = [
    "",
    "UNO",
    "DOS",
    "TRES",
    "CUATRO",
    "CINCO",
    "SEIS",
    "SIETE",
    "OCHO",
    "NUEVE",
  ];
  const especiales = [
    "",
    "ONCE",
    "DOCE",
    "TRECE",
    "CATORCE",
    "QUINCE",
    "DIECISEIS",
    "DIECISIETE",
    "DIECIOCHO",
    "DIECINUEVE",
  ];
  const decenas = [
    "",
    "DIEZ",
    "VEINTE",
    "TREINTA",
    "CUARENTA",
    "CINCUENTA",
    "SESENTA",
    "SETENTA",
    "OCHENTA",
    "NOVENTA",
  ];
  const centenas = [
    "",
    "CIENTO",
    "DOSCIENTOS",
    "TRESCIENTOS",
    "CUATROCIENTOS",
    "QUINIENTOS",
    "SEISCIENTOS",
    "SETECIENTOS",
    "OCHOCIENTOS",
    "NOVECIENTOS",
  ];

  function convertirGrupo(n: number) {
    let resultado = "";

    // Manejo de centenas
    if (n >= 100) {
      if (n === 100) return "CIEN";
      resultado += centenas[Math.floor(n / 100)] + " ";
      n = n % 100;
    }

    // Manejo de decenas y unidades
    if (n >= 10) {
      if (n <= 19) {
        return resultado + especiales[n - 10];
      } else {
        const unidad = n % 10;
        const decena = Math.floor(n / 10);
        if (unidad === 0) {
          return resultado + decenas[decena];
        } else if (decena === 2) {
          return resultado + "VEINTI" + unidades[unidad];
        } else {
          return resultado + decenas[decena] + " Y " + unidades[unidad];
        }
      }
    } else {
      return resultado + unidades[n];
    }
  }

  // Separar parte entera y decimal
  const partes = numero.toString().split(".");
  let entero = parseInt(partes[0]);
  const decimal =
    partes.length > 1 ? partes[1].padEnd(2, "0").substring(0, 2) : "00";

  if (entero === 0) return "CERO CON " + decimal + "/100";

  let resultado = "";

  // Manejo de miles
  if (entero >= 1000) {
    if (Math.floor(entero / 1000) === 1) {
      resultado += "MIL ";
    } else {
      resultado += convertirGrupo(Math.floor(entero / 1000)) + " MIL ";
    }
    entero = entero % 1000;
  }

  // Resto del número
  if (entero > 0) {
    resultado += convertirGrupo(entero);
  }

  // Agregar decimales
  return resultado.trim() + " CON " + decimal + "/100";
}

const fechaDDMMYYYY = (fechaValue : any) => {
  // ponytail: "YYYY-MM-DD" (input type=date) se parsea como UTC y en zona -5 retrocede un día
  const soloFecha = typeof fechaValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fechaValue);
  if (soloFecha) {
    const [anio, mes, dia] = fechaValue.split('-');
    return `${dia}/${mes}/${anio}`;
  }
  const fecha = new Date(fechaValue);
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const anio = fecha.getFullYear();
  return `${dia}/${mes}/${anio}`;
};

const fechaYYYYMMDD = (fechaValue : any) => {
  const fecha = new Date(fechaValue);
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const anio = fecha.getFullYear();
  return `${anio}-${mes}-${dia}`;
};

// Helper function to clean text
const cleanText = (text: string | undefined | null): string => {
  if (!text) return "";
  // First normalize with NFC to preserve composed characters
  let cleanedText = text.toString().normalize('NFC');
  
  // Replace problematic Unicode characters with their ASCII equivalents
  cleanedText = cleanedText
    .replace(/[\u2010-\u2015]/g, '-') // Replace various dash types with regular hyphen
    .replace(/[\u2018\u2019]/g, "'")  // Replace smart quotes with regular apostrophe
    .replace(/[\u201C\u201D]/g, '"')  // Replace smart quotes with regular quotes
    .replace(/[\u2026]/g, '...')      // Replace ellipsis with three dots
    .replace(/[\u00A0]/g, ' ')        // Replace non-breaking space with regular space
    .replace(/[\u2013\u2014]/g, '-'); // Replace en-dash and em-dash with hyphen
  
  return cleanedText;
};

function fitTextInBox(doc : any, text : any, x : any, y : any, width : any, height : any, options : any = {}) {
  let fontSize = options.fontSize || 9; // Start with default font size
  const minFontSize = options.minFontSize || 6; // Minimum acceptable font size
  
  doc.fontSize(fontSize);
  
  // Check if text fits within the box
  while (fontSize > minFontSize && doc.heightOfString(text, {width}) > height) {
    fontSize -= 0.5;
    doc.fontSize(fontSize);
  }
  
  // Draw the text
  doc.text(text, x, y, {
    width: width,
    height: height,
    align: options.align || "left"
  });
  
  // Reset font size to default
  doc.fontSize(options.fontSize || 9);
}

type ColumnaCabecera = {
  label: string;
  labelX: number;
  valueX: number;
  valueWidth: number;
  value: any;
  bold?: boolean;
  fontSize?: number;
};

/**
 * Dibuja las filas "Etiqueta : valor" de la cabecera del cliente dejando que
 * cada fila crezca según lo que ocupe su texto, en lugar de colocarlas en `y`
 * fijas (una dirección de dos líneas ya no pisa la fila siguiente) y sin
 * encoger la letra. Devuelve la Y donde termina la última fila; con
 * `soloMedir` calcula esa Y sin pintar nada, para poder dimensionar la caja
 * antes de dibujarla.
 */
function renderFilasCabecera(
  doc: any,
  filas: ColumnaCabecera[][],
  opciones: { y: number; fontSize?: number; espacioFila?: number; soloMedir?: boolean }
): number {
  const base = opciones.fontSize ?? 10;
  const espacio = opciones.espacioFila ?? 4;
  let y = opciones.y;

  doc.font("Arial").fontSize(base);
  const altoMinimo = doc.currentLineHeight();

  filas.forEach((columnas) => {
    let alto = altoMinimo;

    columnas.forEach((c) => {
      const texto = c.value === null || c.value === undefined ? "" : String(c.value);

      if (c.label && !opciones.soloMedir) {
        doc.font("Arial").fontSize(base).text(c.label, c.labelX, y);
      }

      doc.font(c.bold ? "ArialBlack" : "Arial").fontSize(c.fontSize ?? base);
      if (!opciones.soloMedir) {
        doc.text(texto, c.valueX, y, { width: c.valueWidth });
      }
      alto = Math.max(alto, doc.heightOfString(texto, { width: c.valueWidth }));
    });

    y += alto + espacio;
  });

  doc.font("Arial").fontSize(base);
  return y;
}

type ColumnaPDF = {
  x: number;
  width: number;
  valor: (producto: any, indiceGlobal: number) => string;
  align?: "left" | "center" | "right";
  // wrap: false => una sola línea (columnas numéricas), no aporta altura a la fila
  wrap?: boolean;
  // imagen: ruta absoluta PNG/JPG para la celda; la fila mide al menos altoImagen
  imagen?: (producto: any) => string | null;
  altoImagen?: number;
};

/**
 * Dibuja el listado de productos respetando SIEMPRE el mismo tamaño de fuente:
 * el texto largo se muestra completo en varias líneas y, cuando la fila ya no
 * entra en el contenedor (startY..endY), se abre una página nueva.
 * Sustituye al esquema anterior de "N productos por página + fitTextInBox",
 * que encogía la letra de forma inconsistente entre filas y páginas.
 */
function renderProductosPaginado(
  doc: any,
  productos: any[],
  opciones: {
    columnas: ColumnaPDF[];
    startY: number;
    endY: number;
    nuevaPagina: () => void;
    font?: string;
    fontSize?: number;
    espacioFila?: number;
  }
) {
  const { columnas, startY, endY, nuevaPagina } = opciones;
  const font = opciones.font ?? "Arial";
  const fontSize = opciones.fontSize ?? 9;
  const espacioFila = opciones.espacioFila ?? 6;

  let y = startY;
  let esPrimera = true;

  const abrirPagina = () => {
    if (!esPrimera) doc.addPage();
    esPrimera = false;
    nuevaPagina();
    y = startY;
  };

  abrirPagina();

  (productos ?? []).forEach((producto, i) => {
    doc.font(font).fontSize(fontSize);

    const textos = columnas.map((c) => c.valor(producto, i));
    const alturaFila =
      Math.max(
        ...columnas.map((c, idx) =>
          c.imagen
            ? c.altoImagen ?? 50
            : c.wrap === false
            ? doc.currentLineHeight()
            : doc.heightOfString(textos[idx], { width: c.width })
        )
      ) + espacioFila;

    // `y > startY` evita dejar una página en blanco cuando una sola fila es más
    // alta que el contenedor entero: en ese caso se dibuja desbordando.
    if (y + alturaFila > endY && y > startY) abrirPagina();

    columnas.forEach((c, idx) => {
      if (c.imagen) {
        const ruta = c.imagen(producto);
        try {
          if (ruta) doc.image(ruta, c.x, y, { fit: [c.width, c.altoImagen ?? 50], align: "center", valign: "center" });
        } catch {
          // ponytail: pdfkit no soporta webp; esa imagen se omite
        }
        return;
      }
      doc
        .font(font)
        .fontSize(fontSize)
        .text(textos[idx], c.x, y, {
          width: c.width,
          align: c.align ?? "left",
          lineBreak: c.wrap !== false,
        });
    });

    y += alturaFila;
  });
}

export { addNumberToEnd, slugConverter, removeDuplicates, numeroATexto, fechaDDMMYYYY, fechaYYYYMMDD, cleanText, fitTextInBox, renderProductosPaginado, renderFilasCabecera }