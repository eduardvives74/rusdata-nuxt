import Ubigeo from "../../dbModels/ubigeo";

export default defineEventHandler(async () => {
  try {
    const departamentos = await Ubigeo.find({}).lean();

    return departamentos.map((dep: any) => ({
      id: parseInt(dep.codigo),
      nombre: dep.nombre,
      provincias: dep.provincias.map((prov: any) => ({
        id: parseInt(dep.codigo + prov.codigo),
        nombre: prov.nombre,
        idDepartamento: parseInt(dep.codigo),
        distritos: prov.distritos.map((dist: any) => ({
          id: parseInt(dist.ubigeo),
          nombre: dist.nombre,
          idProvincia: parseInt(dep.codigo + prov.codigo),
        })),
      })),
    }));
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: `Error al obtener ubigeo: ${error.message}`,
    });
  }
});
