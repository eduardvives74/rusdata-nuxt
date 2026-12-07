import { camposRotulo, getPlantillaRotulo, plantillaRotuloDefault } from "~~/server/utils/rotulo-guia";

// Plantilla guardada (o la de fábrica) + campos disponibles para el editor del panel.
// Se guarda con POST /api/configuracion/rotulo-guia { valores: plantilla }
export default defineEventHandler(async () => ({
  plantilla: await getPlantillaRotulo(),
  plantillaDefault: plantillaRotuloDefault,
  campos: camposRotulo.map(({ key, label }) => ({ key, label })),
}));
