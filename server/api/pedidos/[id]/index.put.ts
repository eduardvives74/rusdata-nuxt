import { pedido as pedidoDB } from "~~/server/dbModels";


interface IRequestBody {
  estado: string;
}

export default defineEventHandler(async (event) => {
  try {
    const id = event?.context?.params?.id;

    const { estado} =
    await readBody<IRequestBody>(event);

    const data : any = await pedidoDB.findOneAndUpdate({ nPedido : id }, {
      estadoPedido : estado
    });

    if(!data) {
      return {
        error: true,
        message: 'Pedido no encontrado'
      }
    }

    await registrarActividad(event, { accion: "editar", entidad: "pedido", entidadId: id, entidadNombre: `Pedido ${id} → ${estado}` });

    return {
      success: true,
      message: "Estado de Pedido Actualizado Correctamente",
    }
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
    };
  }
});