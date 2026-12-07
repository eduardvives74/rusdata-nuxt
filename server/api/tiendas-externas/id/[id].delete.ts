import { tiendaExterna as tiendaExternaDB } from '~~/server/dbModels'

export default defineEventHandler(async (event) => {
  try {
    const id = event.context.params?.id
    const tienda = await tiendaExternaDB.findByIdAndDelete(id)

    if (!tienda) {
      event.res.statusCode = 404
      return { success: false, message: 'Tienda externa no encontrada.' }
    }

    await registrarActividad(event, { accion: "eliminar", entidad: "tienda-externa", entidadId: id, entidadNombre: tienda?.nombre || "" })

    return { success: true, message: 'Tienda externa eliminada correctamente.' }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500
    return { success: false, message: 'Error al eliminar tienda externa.', error: err }
  }
})
