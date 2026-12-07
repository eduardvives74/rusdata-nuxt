import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    nombre: String,
    slug: String,
    visible: Boolean
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("AtributoProducto", schema, "atributoProducto");