import { pedido } from "~~/server/dbModels";

interface IRequestBody {
  datosPedido: any,
  productos: any,
}

function fillZeros(number : number, length : number) {
  let filledText = '' + number;
  while (filledText.length < length) {
      filledText = '0' + filledText;
  }
  return filledText;
}

export default defineEventHandler(async (event) => {
  
  const { datosPedido, productos } = await readBody<IRequestBody>(event);

  const validRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

  if (!datosPedido.correo.match(validRegex)) {
    return {
      success: false,
      message: 'Ingrese un correo valido'
    }
  }


  try {
      const codControl = `XERC`
      let pedidoUnico = false
      let nPedido = fillZeros(Math.floor(Math.random() * (999999 - 1 + 1) + 1), 6)

      while (pedidoUnico === false) {
        const ultimoPedido = await pedido.findOne({ nPedido })
        if (ultimoPedido === null) {
          pedidoUnico = true
        } else {
          nPedido = fillZeros(Math.floor(Math.random() * (999999 - 1 + 1) + 1), 6)
        }
      }

      const newPedido : any= await pedido.create({
        ...datosPedido,
        codControl,
        nPedido,
        productos
      });

      return {
        success: true,
        pedido: newPedido
      };

  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      success: false,
      code: "ERROR",
      message: "Algo ha salido mal.",
      err
    };
  }
});