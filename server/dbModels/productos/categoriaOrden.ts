import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    categoriaId: { type: String, required: true, unique: true },
    orden: [String],
  },
  { timestamps: true }
);

export default mongoose.model("CategoriaOrden", schema, "categoriaOrden");
