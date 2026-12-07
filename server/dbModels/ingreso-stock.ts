import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
  producto_id: { type: mongoose.Schema.Types.ObjectId, ref: "Producto" },
  nombre: String,
  sku: String,
  sku_compatibilidad: String,
  codigo_interno: String,
  imagenPrincipal: mongoose.Schema.Types.Mixed,
  cantidad: Number,
  precio_compra: Number,
  precio_venta: Number,
  precio_minimo: Number,
  ganancia_unitaria: Number,
  ganancia_total: Number,
  subtotal_compra: Number,
  notas: String,
});

const schema = new mongoose.Schema(
  {
    numero_ingreso: Number,
    fecha_ingreso: String,
    proveedor: {
      nombre: String,
      ruc: String,
      contacto: String,
    },
    tipo_comprobante: String,
    numero_comprobante: String,
    imagenesDocumento: [String],
    items: [itemSchema],
    total_compra: Number,
    total_items: Number,
    total_unidades: Number,
    ganancia_estimada: Number,
    moneda: String,
    observaciones: String,
    estado: { type: String, default: "COMPLETADO" },
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("IngresoStock", schema, "ingreso_stock");
