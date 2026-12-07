import { producto as productoDB } from "~~/server/dbModels";
import { Types } from "mongoose";

interface IRequestBody {
  productosIds: string[];
  categoriasAAgregar?: any[];
  idsAEliminar?: string[];
  accion: "mover" | "agregar" | "quitar";
}

export default defineEventHandler(async (event) => {
  try {
    const { productosIds, categoriasAAgregar, idsAEliminar, accion } =
      await readBody<IRequestBody>(event);

    const productos: any[] = await productoDB.find({
      _id: { $in: productosIds.map((id) => new Types.ObjectId(id)) },
    });

    const eliminarSet = new Set(idsAEliminar || []);

    const updatePromises = productos.map(async (producto: any) => {
      let categorias: any[] = producto.categorias || [];

      if (accion === "mover") {
        if (eliminarSet.size > 0) {
          categorias = categorias.filter(
            (c: any) => !eliminarSet.has(c._id?.toString())
          );
        }
        for (const cat of categoriasAAgregar || []) {
          const yaExiste = categorias.some(
            (c: any) => c._id?.toString() === cat._id?.toString()
          );
          if (!yaExiste) categorias.push(cat);
        }
      } else if (accion === "agregar") {
        for (const cat of categoriasAAgregar || []) {
          const yaExiste = categorias.some(
            (c: any) => c._id?.toString() === cat._id?.toString()
          );
          if (!yaExiste) categorias.push(cat);
        }
      } else if (accion === "quitar") {
        if (eliminarSet.size > 0) {
          categorias = categorias.filter(
            (c: any) => !eliminarSet.has(c._id?.toString())
          );
        }
      }

      return productoDB.findOneAndUpdate({ _id: producto._id }, { categorias });
    });

    await Promise.all(updatePromises);

    const accionTexto =
      accion === "mover"
        ? "movido(s)"
        : accion === "agregar"
        ? "actualizado(s)"
        : "quitado(s) de la categoría";

    return {
      success: true,
      message: `${productos.length} producto(s) ${accionTexto} correctamente`,
    };
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return { code: "ERROR", message: "Algo ha salido mal." };
  }
});
