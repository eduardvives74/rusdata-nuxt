import mongoose from "mongoose";

const schema: any = new mongoose.Schema(
  {
    usuarioId: mongoose.Schema.Types.Mixed,
    usuarioNombre: String,
    usuarioCorreo: String,
    accion: String, // crear | editar | eliminar
    entidad: String, // producto | categoria | etiqueta | atributo | usuario | rol
    entidadId: mongoose.Schema.Types.Mixed,
    entidadNombre: String,
    fecha: Date,
  },
  { timestamps: true, strict: true }
);

export default mongoose.models.Actividad || mongoose.model("Actividad", schema, "actividad");
