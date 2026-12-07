import mongoose from "mongoose";

const schema : any = new mongoose.Schema(
  {
    nombre: String,
    slug: String,
    descripcion: String,
    miniatura: Object || String || null,
    categoriaPadre: Object || String || null,
    visible: Boolean
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("CategoriaProducto", schema, "categoriaProducto");