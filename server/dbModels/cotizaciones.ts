import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    monedaCotizacion: Object,
    informacionCliente: Object,
    documentosCondiciones: Object,
    tasaCambio: Number,
    productosCotizacion: Array,
    montoTotal: Number,
    subTotal: Number,
    IGV: Number,
    documento: Object,
    datosOrdenCompra: Object,
    dataGuiaRemision: Object,
  },
  { timestamps: true, strict: true, strictQuery: true }
);

export default mongoose.model("Cotizaciones", schema, "cotizaciones");