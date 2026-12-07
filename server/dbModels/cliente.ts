import mongoose from "mongoose";

const schema : any = new mongoose.Schema(
  {
    tipoDocumento: String,
    documento: { type: String, unique: true },
    nombre: String,
    contacto: String,
    direccion: String,
    referencia: String,
    correo: String,
    telefono: String,
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("Cliente", schema, "cliente");
