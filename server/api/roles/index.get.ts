import { rol } from "~~/server/dbModels";

export default defineEventHandler(async () => {
  try {
    const roles = await rol.find().sort({ nombre: 1 }).lean();
    return { success: true, roles };
  } catch (err) {
    console.error(err);
    return { success: false, message: "Algo ha salido mal.", roles: [] };
  }
});
