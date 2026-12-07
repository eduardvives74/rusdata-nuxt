// Descarga el rótulo A4 (plantilla en Configuración > Rótulo Guía) de una guía de remisión
export const descargarRotuloGuia = (idCotizacion: string) => {
  const link = document.createElement("a");
  link.href = `${useRuntimeConfig().public.apiBase}/rotulo-guia/pdf?id=${idCotizacion}`;
  link.download = "";
  document.body.appendChild(link);
  link.click();
  link.remove();
};
