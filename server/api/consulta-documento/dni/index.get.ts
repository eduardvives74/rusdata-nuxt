
import axios from 'axios'
const config = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  try {

    const query = getQuery(event);
    const dni: any = query.dni ? query.dni : null;

    const response = await axios(`https://api.decolecta.com/v1/reniec/dni?numero=${dni}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${config.rucKey}`
      }
    })

    return {
      error: false,
      message: "Datos Obtenidos correctamente",
      resultado: response.data
    }
    
  } catch (err) {
    
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
      err
    };
  }
});