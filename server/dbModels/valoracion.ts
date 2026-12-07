import mongoose from "mongoose";

// Reseñas de producto. Se crean pendientes (aprobada=false) y solo se publican
// (web, schema.org y feed de Google Merchant Center) tras moderarlas en el panel.
const schema : any = new mongoose.Schema(
  {
    producto: { type: mongoose.Schema.Types.ObjectId, ref: "Producto", required: true, index: true },
    // ponytail: el formulario ya no pide nombre/correo/título; "Cliente" cubre el autor
    // que exigen schema.org y el feed de Merchant Center. Se conservan para reseñas antiguas.
    nombre: { type: String, default: "Cliente" },
    correo: String, // privado: nunca exponer en endpoints públicos
    calificacion: { type: Number, required: true, min: 1, max: 5 },
    titulo: String,
    comentario: { type: String, required: true },
    aprobada: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("Valoracion", schema, "valoracion");
