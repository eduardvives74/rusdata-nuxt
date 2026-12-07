import { tiendaExterna as tiendaExternaDB } from '~~/server/dbModels'

export default defineEventHandler(async (event) => {
  try {
    const id = event.context.params?.id
    const body = await readBody(event)

    if (!body.nombre || !body.endpoint) {
      event.res.statusCode = 400
      return { success: false, message: 'Nombre y endpoint son requeridos.' }
    }

    const tienda = await tiendaExternaDB.findByIdAndUpdate(
      id,
      { nombre: body.nombre, endpoint: body.endpoint, activo: body.activo ?? true },
      { new: true }
    )

    if (!tienda) {
      event.res.statusCode = 404
      return { success: false, message: 'Tienda externa no encontrada.' }
    }

    await registrarActividad(event, { accion: "editar", entidad: "tienda-externa", entidadId: id, entidadNombre: tienda?.nombre || body.nombre })

    return { success: true, message: 'Tienda externa actualizada correctamente.', tienda }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500
    return { success: false, message: 'Error al actualizar tienda externa.', error: err }
  }
})
