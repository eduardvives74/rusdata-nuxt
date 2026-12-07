import { rol } from "~~/server/dbModels";

export default defineEventHandler(async (event) => {
  const id = event.context.params?.id;
  try {
    const data = await rol.findById(id).lean();
    if (!data) return { success: false, message: "Tipo no encontrado." };
    return { success: true, rol: data };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { success: false, message: "Algo ha salido mal." };
  }
});
