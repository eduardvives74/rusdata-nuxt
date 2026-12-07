import mongoose from "mongoose";

const schema: any = new mongoose.Schema(
  {
    nombre: { type: String, unique: true },
    permisos: { type: [String], default: [] },
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.models.Rol || mongoose.model("Rol", schema, "rol");
