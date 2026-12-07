import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    nombre: String,
    apellido: String,
    empresa: String,
    direccion: Object,
    telefono: String,
    correo: String,
    metodoPago: String,
    estadoPedido: String,
    terminosCondiciones: Boolean,
    comprobantePago: Object || null,
    codControl: String,
    nPedido: String,
    productos: Array,
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("Pedido", schema, "pedido");