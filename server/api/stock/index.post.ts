import { ingresoStock, producto as productoDB } from "~~/server/dbModels";

interface IRequestBody {
  id?: string;
  fecha_ingreso: string;
  proveedor: {
    nombre: string;
    ruc: string;
    contacto: string;
  };
  tipo_comprobante: string;
  numero_comprobante: string;
  imagenesDocumento?: string[];
  items: any[];
  total_compra: number;
  total_items: number;
  total_unidades: number;
  ganancia_estimada: number;
  moneda: string;
  observaciones: string;
  estado: string;
}

// Actualiza precioMinimo del producto solo si se envió en el item
async function actualizarPreciosMinimos(items: any[]) {
  for (const item of items) {
    if (item.producto_id && item.precio_minimo !== undefined && item.precio_minimo !== null && item.precio_minimo !== "") {
      await productoDB.updateOne({ _id: item.producto_id }, { precioMinimo: Number(item.precio_minimo) });
    }
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody<IRequestBody>(event);

  const {
    id,
    fecha_ingreso,
    proveedor,
    tipo_comprobante,
    numero_comprobante,
    imagenesDocumento,
    items,
    total_compra,
    total_items,
    total_unidades,
    ganancia_estimada,
    moneda,
    observaciones,
    estado,
  } = body;

  if (!items || items.length === 0) {
    return {
      error: true,
      message: "Debe agregar al menos un producto al ingreso.",
    };
  }

  if (!fecha_ingreso) {
    return {
      error: true,
      message: "La fecha de ingreso es obligatoria.",
    };
  }

  try {
    // Check if updating existing record
    const existente: any = id
      ? await ingresoStock.findOne({ _id: id })
      : false;

    if (existente) {
      const data: any = await ingresoStock.findOneAndUpdate(
        { _id: id },
        {
          fecha_ingreso,
          proveedor,
          tipo_comprobante,
          numero_comprobante,
          items,
          total_compra,
          total_items,
          total_unidades,
          ganancia_estimada,
          moneda,
          observaciones,
          estado,
        },
        { new: true }
      );

      // Update product inventory quantities
      for (const item of items) {
        if (item.producto_id) {
          // Calculate difference from previous items
          const prevItem = existente.items.find(
            (pi: any) => pi.producto_id?.toString() === item.producto_id
          );
          const prevCantidad = prevItem ? prevItem.cantidad : 0;
          const diff = item.cantidad - prevCantidad;

          if (diff !== 0) {
            await productoDB.findOneAndUpdate(
              { _id: item.producto_id },
              { $inc: { "inventario.cantidad_producto": diff } }
            );
          }
        }
      }
      await actualizarPreciosMinimos(items);

      await registrarActividad(event, { accion: "editar", entidad: "ingreso-stock", entidadId: data?._id, entidadNombre: `Ingreso #${data?.numero_ingreso ?? ""} - ${numero_comprobante || proveedor?.nombre || ""}`.trim() });

      return {
        error: false,
        message: "Se ha actualizado el ingreso de stock correctamente.",
        data,
      };
    } else {
      // Generate next ingreso number
      const ultimoIngreso: any = await ingresoStock
        .findOne({})
        .sort({ numero_ingreso: -1 });

      const siguienteNumero = ultimoIngreso
        ? ultimoIngreso.numero_ingreso + 1
        : 1;

      const data: any = await ingresoStock.create({
        numero_ingreso: siguienteNumero,
        fecha_ingreso,
        proveedor,
        tipo_comprobante,
        numero_comprobante,
        imagenesDocumento: imagenesDocumento || [],
        items,
        total_compra,
        total_items,
        total_unidades,
        ganancia_estimada,
        moneda,
        observaciones,
        estado: estado || "COMPLETADO",
      });

      // Update product inventory quantities
      for (const item of items) {
        if (item.producto_id) {
          await productoDB.findOneAndUpdate(
            { _id: item.producto_id },
            { $inc: { "inventario.cantidad_producto": item.cantidad } }
          );
        }
      }
      await actualizarPreciosMinimos(items);

      await registrarActividad(event, { accion: "crear", entidad: "ingreso-stock", entidadId: data?._id, entidadNombre: `Ingreso #${data?.numero_ingreso ?? ""} - ${numero_comprobante || proveedor?.nombre || ""}`.trim() });

      return {
        error: false,
        message: "Se ha registrado el ingreso de stock correctamente.",
        data,
      };
    }
  } catch (err) {
    console.error(err);
    event.res.statusCode = 500;
    return {
      error: true,
      message: "Algo ha salido mal. Intente nuevamente",
      err,
    };
  }
});
