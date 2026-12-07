
import axios from 'axios'
const config = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  try {

    const query = getQuery(event);
    const ruc: any = query.ruc ? query.ruc : null;

    const response = await axios(`https://api.decolecta.com/v1/sunat/ruc/full?numero=${ruc}`, {
      method: 'GET',
      headers: {
        Accept: "application/json",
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