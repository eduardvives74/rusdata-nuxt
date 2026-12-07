import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    nombre: String,
    slug: String,
    descripcion: String,
    miniatura: Object || String || null,
    visible: Boolean
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("EtiquetaProducto", schema, "etiquetaProducto");