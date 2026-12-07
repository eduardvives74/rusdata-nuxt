const rusdata = db.getSiblingDB("rusdata");

const categories = [
  ["Impresoras", "impresoras"],
  ["Tintas y tóneres", "tintas-y-toneres"],
  ["Computación", "computacion"],
  ["Almacenamiento", "almacenamiento"],
].map(([nombre, slug]) => ({ _id: new ObjectId(), nombre, slug, visible: true }));

const brandAttribute = { _id: new ObjectId(), nombre: "Marca", slug: "marca", visible: true };
const brands = [
  ["Brother", "brother"],
  ["HP", "hp"],
  ["Epson", "epson"],
  ["Kingston", "kingston"],
  ["Western Digital", "western-digital"],
].map(([nombre, slug]) => ({
  _id: new ObjectId(), nombre, slug, visible: true, atributoID: brandAttribute._id.toString(),
}));

const fixtures = [
  ["Impresora láser Brother HL-1202", "brother-hl-1202", "HL-1202", "brother-hl-1202.jpg", 0, 0, 119, 0, "Impresora láser monocromática compacta para documentos de oficina."],
  ["Impresora multifunción Brother MFC-T4500DW", "brother-mfc-t4500dw", "MFC-T4500DW", "brother-mfc-t4500dw.jpg", 0, 0, 495, 459, "Impresora multifunción a color de tanque de tinta para documentos de oficina."],
  ["Tóner HP 651A cian", "hp-651a-cian", "CE341A", "hp-ce341a-cian.jpg", 1, 1, 185, 0, "Cartucho de tóner cian de la línea HP LaserJet. Comprueba la compatibilidad con tu impresora."],
  ["Tinta Epson T544 negro", "epson-t544-negro", "T544120-AL", "epson-t544-negro.jpg", 1, 2, 13.9, 0, "Botella de tinta negra de la serie Epson T544 para equipos EcoTank compatibles."],
  ["Memoria Kingston DDR4 SO-DIMM 8 GB", "kingston-ddr4-8gb", "KVR26S19S8/8", "kingston-ddr4-8gb.jpg", 2, 3, 37, 0, "Módulo de memoria de 8 GB para portátiles y equipos compactos compatibles."],
  ["Disco duro WD Red Pro 12 TB", "wd-red-pro-12tb", "WD121KFBX", "wd-red-pro-12tb.gif", 3, 4, 389, 0, "Disco duro para almacenamiento NAS con capacidad de 12 TB."],
];

rusdata.categoriaProducto.insertMany(categories);
rusdata.atributoProducto.insertOne(brandAttribute);
rusdata.itemAtributoProducto.insertMany(brands);
rusdata.configuracionTienda.insertOne({ nombre: "tasa-cambio", valores: { tasa: 3.50 } });
rusdata.producto.insertMany(fixtures.map((fixture, index) => {
  const [nombre, slug, sku, image, category, brand, precio_regular, precio_oferta, descripcion] = fixture;
  const timestamp = new Date(Date.now() - index * 1000);
  return {
    nombre, slug, sku, precio_regular, precio_oferta,
    codigo_interno: "RSD-" + (101 + index),
    descripcion_corta: "<p>" + descripcion + "</p>",
    descripcion_larga: "<p>" + descripcion + "</p>",
    caracteristicas: "",
    categorias: [categories[category]],
    atributos: [{ ...brandAttribute, items: [brands[brand]] }],
    imagenPrincipal: { url: "/img/rusdata/" + image },
    galeriaImagenes: [],
    informacion_producto: { fabricante: "", fabricanteArchivo: null, oficial: "", oficialArchivo: null },
    etiquetas: [],
    inventario: { estado_inventario: { title: "Hay Existencia" }, cantidad_producto: 12 },
    gestionar_inventario: true,
    visible: true,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}));
