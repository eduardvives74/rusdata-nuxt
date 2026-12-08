export function renderCabeceraRusdata(doc: PDFKit.PDFDocument, y: number) {
  const x = 28;
  doc.image("public/logo-rusdata.png", x, y, { fit: [160, 52] });

  doc
    .fillColor("#000")
    .font("Arial")
    .fontSize(8.5)
    .text("JR. IQUIQUE N° 239 - BREÑA - LIMA", x, y + 58)
    .text("ventas@rusdata.com.pe  |  (+51) 949 140 554", x, y + 70);
}
