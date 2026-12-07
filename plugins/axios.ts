import axios from "axios";
export default defineNuxtPlugin((nuxtApp) => {
  let api = axios.create({
    headers: {
      common: {},
    },
  });
  // 401 -> sesionExpirada. Solo en cliente: en el servidor el axios por defecto
  // es un singleton compartido y se apilarían interceptores en cada request.
  if (import.meta.client) {
    const on401 = (err: any) => {
      if (err?.response?.status === 401) sesionExpirada(nuxtApp);
      return Promise.reject(err);
    };
    axios.interceptors.response.use(undefined, on401);
    api.interceptors.response.use(undefined, on401);
  }
  return {
    provide: {
      api: api,
    },
  };
});
