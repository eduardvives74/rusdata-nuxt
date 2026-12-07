import mongoose from "mongoose";

// Choferes/vehículos usados en guías de remisión con Transporte Privado.
// Clave: documento del chofer; cada guía emitida actualiza sus datos al último uso.
const schema: any = new mongoose.Schema(
  {
    documentoTransportista: Object, // tipo de documento del chofer { value, label }
    rucTransportista: { type: String, unique: true }, // documento del chofer
    razonSocialTransportista: String,
    certificadoHabilitacion: String,
    placaTransportista: String,
    nombreChofer: String,
    apellidoChofer: String,
    licenciaChofer: String,
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("TransportistaPrivado", schema, "transportista_privado");
