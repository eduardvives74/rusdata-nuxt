
import axios from "axios";

export default defineNuxtPlugin(async () => {
  // Solo ejecutar en el cliente para evitar hidratación
  const config = useRuntimeConfig();
  const modoCatalogo = useState('modoCatalogo', () => false)
  
  // Solo hacer la consulta si no tenemos datos
  if (!modoCatalogo.value) {
    try {
      const response: any = await axios(
        `${config.public.apiBase}/configuracion/modo-catalogo`,
        {
          method: "GET",
        }
      );
    
      if (!response.data.error) {
        modoCatalogo.value = response.data.valores.modoCatalogo;
      }

    } catch (error) {
      console.error('Error fetching modo catalogo:', error)
      modoCatalogo.value = false
    }
  }
})