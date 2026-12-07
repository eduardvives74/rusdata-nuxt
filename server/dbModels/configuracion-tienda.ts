import mongoose from "mongoose";

const schema : any = new mongoose.Schema(
  {
    nombre: String,
    valores: Object || Array  || null,
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("ConfiguracionTienda", schema, "configuracionTienda");