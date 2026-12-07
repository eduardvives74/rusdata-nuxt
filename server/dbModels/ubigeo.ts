import mongoose from "mongoose";

const distritoSchema = new mongoose.Schema(
  {
    codigo: String,
    ubigeo: String,
    nombre: String,
  },
  { _id: false }
);

const provinciaSchema = new mongoose.Schema(
  {
    codigo: String,
    nombre: String,
    distritos: [distritoSchema],
  },
  { _id: false }
);

const ubigeoSchema = new mongoose.Schema(
  {
    codigo: String,
    nombre: String,
    provincias: [provinciaSchema],
  },
  { strict: true }
);

export default mongoose.models.Ubigeo ||
  mongoose.model("Ubigeo", ubigeoSchema, "ubigeo");
