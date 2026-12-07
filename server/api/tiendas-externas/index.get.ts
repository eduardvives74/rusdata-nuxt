import { tiendaExterna as tiendaExternaDB } from '~~/server/dbModels'

export default defineEventHandler(async (event) => {
  try {
    const tiendas = await tiendaExternaDB.find({}).sort({ createdAt: -1 })
    return { success: true, tiendas }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500
    return { success: false, message: 'Error al obtener tiendas externas.', error: err }
  }
})
