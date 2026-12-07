type itemIngresoStock = {
  producto_id: String;
  nombre: String;
  sku: String;
  sku_compatibilidad: String;
  codigo_interno: String;
  imagenPrincipal: String | Object;
  cantidad: Number;
  precio_compra: Number;
  precio_venta: Number;
  precio_minimo?: Number | null;
  ganancia_unitaria: Number;
  ganancia_total: Number;
  subtotal_compra: Number;
  notas: String;
};

type ingresoStock = {
  _id?: String;
  numero_ingreso: Number;
  fecha_ingreso: String;
  proveedor: {
    nombre: String;
    ruc: String;
    contacto: String;
  };
  tipo_comprobante: String;
  numero_comprobante: String;
  items: itemIngresoStock[];
  total_compra: Number;
  total_items: Number;
  total_unidades: Number;
  ganancia_estimada: Number;
  moneda: String;
  observaciones: String;
  estado: String;
  createdAt?: String;
  updatedAt?: String;
};

export type { ingresoStock, itemIngresoStock };
