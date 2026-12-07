import { tiendaExterna as tiendaExternaDB } from '~~/server/dbModels'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)

    if (!body.nombre || !body.endpoint) {
      event.res.statusCode = 400
      return { success: false, message: 'Nombre y endpoint son requeridos.' }
    }

    const tienda = await tiendaExternaDB.create({
      nombre: body.nombre,
      endpoint: body.endpoint,
      activo: body.activo ?? true,
    })

    await registrarActividad(event, { accion: "crear", entidad: "tienda-externa", entidadId: tienda?._id, entidadNombre: tienda?.nombre || body.nombre })

    return { success: true, message: 'Tienda externa creada correctamente.', tienda }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500
    return { success: false, message: 'Error al crear tienda externa.', error: err }
  }
})
