import mongoose from 'mongoose'

const schema: any = new mongoose.Schema(
  {
    nombre: String,
    endpoint: String, // URL base del endpoint de stock, ej: https://otratienda.com/api/stock-externo
    activo: { type: Boolean, default: true },
  },
  { timestamps: true, strict: true, strictQuery: true }
)

export default mongoose.model('TiendaExterna', schema, 'tiendaExterna')
