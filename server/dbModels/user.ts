import mongoose from "mongoose";
import bcrypt from "mongoose-bcrypt";
const schema : any = new mongoose.Schema(
  {
    correo: { type: String, unique: true },
    pswd: { type: String, bcrypt: true },
    nombre: String,
    apellido: String,
    usuario: String,
    tipo: String,
    empresa: String,
    direccion: Object || null,
    telefono: String,
    creadoEn: Date,
    actualizadoEn: Date,
    avatar: Object || null,
  },
  { timestamps: true, strict: true, strictQuery: true }
);
schema.plugin(bcrypt);

export default mongoose.model("Usuario", schema, "usuario");