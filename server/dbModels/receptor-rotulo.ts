import mongoose from "mongoose";

// Personas que reciben el paquete de una guía de remisión (datos del rótulo).
// Clave: documento; cada guía emitida actualiza sus datos al último uso.
const schema: any = new mongoose.Schema(
  {
    documento: { type: String, unique: true },
    nombre: String,
    celular: String,
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("ReceptorRotulo", schema, "receptor_rotulo");
