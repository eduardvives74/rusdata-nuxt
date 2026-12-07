<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Productos</h1>
    </div>
    <div class="panel-box">
      <div class="d-flex">
        <div class="col-12">
          <h2>Lista de productos</h2>
        </div>
        <div class="col-12">
          <div class="d-flex">
            <div class="col-4 acciones-lista">
              <transition name="fade-in-fast" mode="out-in">
                <button
                  v-if="productosSeleccionados.length > 0"
                  class="btn btn-danger mt-1"
                  @click="eliminarProductosSeleccionados"
                >
                  Eliminar Seleccionados
                </button>
              </transition>
              <button
                class="btn btn-alt mt-1"
                :disabled="exportando"
                @click="exportarCSV"
              >
                <i class="fa fa-file-csv"></i>
                {{
                  exportando
                    ? "Exportando..."
                    : productosSeleccionados.length > 0
                      ? `Exportar Seleccionados (${productosSeleccionados.length})`
                      : "Exportar CSV"
                }}
              </button>
            </div>
            <div class="col-8">
              <div class="input">
                <label for=""><strong>Buscar Producto:</strong> </label>
                <input
                  type="text"
                  @input="buscarProducto"
                  v-model="queryProducto"
                />
              </div>
            </div>
          </div>

          <div class="filtros d-flex mt-1">
            <div class="input">
              <label><strong>Gestión inventario:</strong></label>
              <select v-model="filtros.gestion" @change="aplicarFiltros">
                <option value="">Todos</option>
                <option value="gestionado">Gestiona inventario</option>
                <option value="no_gestionado">No gestiona inventario</option>
              </select>
            </div>
            <div class="input">
              <label><strong>Existencia:</strong></label>
              <select v-model="filtros.existencia" @change="aplicarFiltros">
                <option value="">Todas</option>
                <option value="en_stock">Hay existencia</option>
                <option value="pocos">En el umbral</option>
                <option value="agotado">Sin existencia</option>
              </select>
            </div>
            <div class="input">
              <label><strong>Categoría:</strong></label>
              <select v-model="filtros.categoriaId" @change="aplicarFiltros">
                <option value="">Todas</option>
                <option
                  v-for="cat in categorias"
                  :key="cat._id"
                  :value="cat._id"
                >
                  {{ cat.nombre }}
                </option>
              </select>
            </div>
            <div class="input">
              <label><strong>Visibilidad:</strong></label>
              <select v-model="filtros.visibilidad" @change="aplicarFiltros">
                <option value="">Todas</option>
                <option value="visibles">Visibles</option>
                <option value="ocultos">Ocultos</option>
              </select>
            </div>
            <div class="input">
              <label><strong>Ofertas:</strong></label>
              <select v-model="filtros.ofertas" @change="aplicarFiltros">
                <option :value="false">Todos</option>
                <option :value="true">Solo en oferta</option>
              </select>
            </div>
            <div class="input">
              <label><strong>Imagen:</strong></label>
              <select v-model="filtros.sinImagen" @change="aplicarFiltros">
                <option :value="false">Todos</option>
                <option :value="true">Sin imagen</option>
              </select>
            </div>
            <div class="input">
              <label><strong>Por página:</strong></label>
              <select v-model.number="productosPerPage" @change="aplicarFiltros">
                <option v-for="n in [15, 30, 60, 100]" :key="n" :value="n">
                  {{ n }}
                </option>
              </select>
            </div>
            <button
              v-if="hayFiltros"
              class="btn btn-alt mt-1"
              @click="limpiarFiltros"
            >
              Limpiar filtros
            </button>
          </div>

          <label class="seleccionar-todos mt-2">
            <input type="checkbox" @click="selectAllBox($event)" />
            Seleccionar todos
          </label>

          <p v-if="loading" class="text-center mt-2">Cargando Productos</p>
          <p
            v-else-if="productoErrors.sucess === false || productos.length === 0"
            class="text-center mt-2"
          >
            No hay productos cargados.
          </p>

          <div v-else class="grid-productos mt-1">
            <article
              v-for="producto in productos"
              :key="producto._id"
              class="card-producto"
              :class="{
                seleccionado: productosSeleccionados.includes(producto._id),
                oculto: producto.visible === false,
              }"
            >
              <div class="card-media">
                <img
                  :src="producto.imagenPrincipal?.url || '/img/placeholder.webp'"
                  :alt="producto.nombre"
                  loading="lazy"
                />
                <div class="badges">
                  <span v-if="descuento(producto)" class="badge badge-oferta">
                    -{{ descuento(producto) }}%
                  </span>
                  <span
                    v-if="producto.etiqueta_unica?.activa"
                    class="badge"
                    :style="{ background: producto.etiqueta_unica.color || '#333' }"
                  >
                    {{ producto.etiqueta_unica.texto }}
                  </span>
                  <span v-if="producto.visible === false" class="badge badge-oculto">
                    Oculto
                  </span>
                </div>
                <label class="card-check" title="Seleccionar">
                  <input
                    type="checkbox"
                    :value="producto._id"
                    v-model="productosSeleccionados"
                  />
                </label>
                <div class="card-categorias">
                  <span
                    v-for="categoria in producto.categorias"
                    :key="categoria._id"
                    class="chip"
                  >
                    {{ categoria.nombre }}
                  </span>
                </div>
              </div>

              <div class="card-body">
                <div class="card-meta">
                  <span class="sku">{{ producto.sku }}</span>
                  <span>{{ $toDDMMYYYY(producto.createdAt) }}</span>
                </div>
                <h3 class="card-nombre" :title="producto.nombre">
                  {{ producto.nombre }}
                </h3>

                <div class="card-precios">
                  <span class="precio-actual">
                    {{ $USD(producto.precio_oferta || producto.precio_regular) }}
                  </span>
                  <span v-if="descuento(producto)" class="precio-anterior">
                    {{ $USD(producto.precio_regular) }}
                  </span>
                  <span class="precio-minimo">
                    P. mínimo:
                    <strong>{{ producto.precioMinimo ? $USD(producto.precioMinimo) : "—" }}</strong>
                  </span>
                </div>

                <div class="card-stock">
                  <template v-if="producto.gestionar_inventario">
                    <div class="stock-top">
                      <span>
                        <strong>{{ producto.inventario.cantidad_producto }}</strong> uds ·
                        umbral {{ producto.inventario.umbral_pocos_productos }}
                      </span>
                      <!-- Etiqueta no reacciona a cambios de variant: el key la recrea -->
                      <Etiqueta v-bind="estadoStock(producto)" :key="estadoStock(producto).variant" />
                    </div>
                    <div class="stock-barra">
                      <i
                        :class="estadoStock(producto).variant"
                        :style="{ width: barra(producto).nivel + '%' }"
                      ></i>
                      <span class="umbral" :style="{ left: barra(producto).umbral + '%' }"></span>
                    </div>
                  </template>
                  <div v-else class="stock-top">
                    <span>Sin control de inventario</span>
                    <Etiqueta v-bind="estadoStock(producto)" :key="estadoStock(producto).variant" />
                  </div>
                </div>
              </div>

              <div class="card-acciones">
                <NuxtLink :to="`/panel/productos/${producto._id}`" class="accion">
                  <i class="fa fa-pencil"></i><span>Editar</span>
                </NuxtLink>
                <button class="accion" @click="abrirModalStock(producto)">
                  <i class="fa fa-boxes-stacked"></i><span>Stock</span>
                </button>
                <button class="accion" @click="abrirModalPrecios(producto)">
                  <i class="fa fa-tag"></i><span>Precios</span>
                </button>
                <PanelStockMultitienda :sku="producto.sku">
                  <span class="accion">
                    <i class="fas fa-store"></i><span>Tiendas</span>
                  </span>
                </PanelStockMultitienda>
                <div class="accion-mas">
                  <button
                    class="accion"
                    :aria-expanded="optActiva === producto._id"
                    @click="showOptions(producto._id)"
                  >
                    <i class="fas fa-ellipsis"></i><span>Más</span>
                  </button>
                  <transition name="fade-in">
                    <div v-if="optActiva === producto._id" class="menu-mas">
                      <a :href="`/producto/${producto.slug}`" target="_blank">
                        <i class="fa fa-eye"></i> Ver en la web
                      </a>
                      <button
                        class="text-danger"
                        @click="eliminarProductos(producto._id, producto.nombre)"
                      >
                        <i class="fa fa-trash"></i> Eliminar
                      </button>
                    </div>
                  </transition>
                </div>
              </div>
            </article>
          </div>
          <div class="mt-2 mb-1">
            <Paginacion
              :actualPage="actualPage"
              :totalPages="totalPages"
              emit="changePage"
              @changePage="changePagePagel"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Gestionar Stock -->
    <transition name="fade-in" mode="out-in">
      <div
        v-if="stockForm"
        class="modal-overlay"
        @click.self="stockForm = null"
      >
        <div class="modal-contenido">
          <h3>Gestionar stock</h3>
          <p class="text-muted mb-1">{{ stockForm.nombre }}</p>
          <Toggle
            :label="`¿Gestionar Inventario?`"
            v-model:checked="stockForm.gestionar_inventario"
          />
          <template v-if="stockForm.gestionar_inventario">
            <div class="input">
              <label>Cantidad en Inventario</label>
              <input
                type="number"
                v-model.number="stockForm.inventario.cantidad_producto"
              />
            </div>
            <div class="input">
              <label>¿Permitir las reservas?</label>
              <select v-model="stockForm.inventario.permitir_reservas.title">
                <option value="No permitir">No permitir</option>
                <option value="Permitir, pero se avisará al cliente">
                  Permitir, pero se avisará al cliente
                </option>
                <option value="Permitir">Permitir</option>
              </select>
            </div>
            <div class="input">
              <label>Umbral de pocos productos</label>
              <input
                type="number"
                v-model.number="stockForm.inventario.umbral_pocos_productos"
              />
            </div>
          </template>
          <div v-else class="input">
            <label>Estado de Inventario</label>
            <select v-model="stockForm.inventario.estado_inventario.title">
              <option value="Hay Existencia">Hay Existencia</option>
              <option value="Agotado">Agotado</option>
              <option value="Se Puede Reservar">Se Puede Reservar</option>
            </select>
          </div>
          <div class="modal-footer">
            <button @click="stockForm = null" class="btn-alt">Cancelar</button>
            <button @click="guardarStock" class="btn" :disabled="guardandoStock">
              {{ guardandoStock ? "Guardando..." : "Guardar" }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Modal Edición rápida de precios -->
    <transition name="fade-in" mode="out-in">
      <div
        v-if="preciosForm"
        class="modal-overlay"
        @click.self="preciosForm = null"
      >
        <form class="modal-contenido" @submit.prevent="guardarPrecios">
          <h3>Editar precios</h3>
          <p class="text-muted mb-1">{{ preciosForm.nombre }}</p>
          <div class="input">
            <label>Precio regular (USD)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              v-model.number="preciosForm.precio_regular"
            />
          </div>
          <div class="input">
            <label>Precio oferta (USD)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Sin oferta"
              v-model.number="preciosForm.precio_oferta"
            />
          </div>
          <div class="input">
            <label>Precio mínimo de venta (USD)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Sin mínimo"
              v-model.number="preciosForm.precioMinimo"
            />
          </div>
          <div class="precios-resumen">
            <Etiqueta
              :label="`Precio de venta: ${$USD(precioVentaForm || 0)}`"
              variant="white"
            />
            <Etiqueta
              v-if="preciosForm.precio_oferta"
              :key="`of-${errorPrecios.oferta}`"
              :label="
                errorPrecios.oferta
                  ? 'La oferta debe ser menor al regular'
                  : `Descuento ${Math.round((1 - preciosForm.precio_oferta / preciosForm.precio_regular) * 100)}%`
              "
              :variant="errorPrecios.oferta ? 'danger' : 'success'"
            />
            <Etiqueta
              v-if="errorPrecios.minimo"
              label="El mínimo supera el precio de venta"
              variant="danger"
            />
          </div>
          <div class="modal-footer">
            <button type="button" @click="preciosForm = null" class="btn-alt">
              Cancelar
            </button>
            <button
              type="submit"
              class="btn"
              :disabled="guardandoPrecios || errorPrecios.oferta || errorPrecios.minimo"
            >
              {{ guardandoPrecios ? "Guardando..." : "Guardar" }}
            </button>
          </div>
        </form>
      </div>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();

const productos: any = ref([]);
const optActiva: any = ref(null);
const productosSeleccionados: any = ref([]);
const queryProducto = ref("");

const categorias: any = ref([]);
const filtros = ref({
  gestion: "",
  existencia: "",
  categoriaId: "",
  visibilidad: "",
  ofertas: false,
  sinImagen: false,
});
const hayFiltros = computed(
  () =>
    filtros.value.gestion !== "" ||
    filtros.value.existencia !== "" ||
    filtros.value.categoriaId !== "" ||
    filtros.value.visibilidad !== "" ||
    filtros.value.ofertas === true ||
    filtros.value.sinImagen === true,
);

const productoErrors = ref({
  sucess: false,
  message: "",
});
const loading = ref(true);
const exportando = ref(false);

//Pagination
const productosPerPage = ref(15);
const actualPage = ref(1);
const totalPages = ref(1);

const emit = defineEmits(["changePage", "getProductos"]);

function changePagePagel(page: number) {
  actualPage.value = page;
  getProductos();
  emit("changePage", page);
}

// Obtener Productos (siempre vía búsqueda: soporta texto + filtros combinados)
async function getProductos() {
  loading.value = true;
  const response: any = await axios(
    `${config.public.apiBase}/productos/busqueda?pagina=${actualPage.value}&porPagina=${productosPerPage.value}&panel=true`,
    {
      method: "POST",
      data: {
        busqueda: queryProducto.value,
        filtros: {
          gestion: filtros.value.gestion || undefined,
          existencia: filtros.value.existencia || undefined,
          categoriaId: filtros.value.categoriaId || undefined,
          visibilidad: filtros.value.visibilidad || undefined,
          ofertas: filtros.value.ofertas || undefined,
          sinImagen: filtros.value.sinImagen || undefined,
        },
      },
    },
  );
  productoErrors.value.sucess = true;
  productos.value = response.data.productos || [];
  totalPages.value = response.data.totalPages || 1;
  loading.value = false;
  emit("getProductos");
}
getProductos();

// Cargar categorías (árbol) y aplanar con indentación por nivel
async function getCategorias() {
  const response: any = await axios(
    `${config.public.apiBase}/productos/categorias/anidadas?panel=true`,
    { method: "GET" },
  );
  const aplanar = (nodos: any[], nivel = 0): any[] =>
    (nodos || []).flatMap((n: any) => [
      { _id: n._id, nombre: `${"    ".repeat(nivel)}${nivel > 0 ? "└ " : ""}${n.nombre}` },
      ...aplanar(n.childrens, nivel + 1),
    ]);
  categorias.value = aplanar(Array.isArray(response.data) ? response.data : []);
}
getCategorias();

// Aplicar filtros / paginación (vuelve a la página 1)
function aplicarFiltros() {
  actualPage.value = 1;
  getProductos();
}

// Búsqueda con debounce para no lanzar una petición por tecla
let debounceBusqueda: any = null;
function buscarProducto() {
  clearTimeout(debounceBusqueda);
  debounceBusqueda = setTimeout(aplicarFiltros, 350);
}

function limpiarFiltros() {
  filtros.value = {
    gestion: "",
    existencia: "",
    categoriaId: "",
    visibilidad: "",
    ofertas: false,
    sinImagen: false,
  };
  aplicarFiltros();
}

// Exportar a CSV: los seleccionados si hay, si no respetando la búsqueda y los filtros aplicados
async function exportarCSV() {
  exportando.value = true;
  try {
    const blob: any = await $fetch(
      `${config.public.apiBase}/productos/export/filtrados?panel=true`,
      {
        method: "POST",
        body: {
          ids: productosSeleccionados.value.length > 0 ? productosSeleccionados.value : undefined,
          busqueda: queryProducto.value,
          filtros: {
            gestion: filtros.value.gestion || undefined,
            existencia: filtros.value.existencia || undefined,
            categoriaId: filtros.value.categoriaId || undefined,
            visibilidad: filtros.value.visibilidad || undefined,
            ofertas: filtros.value.ofertas || undefined,
            sinImagen: filtros.value.sinImagen || undefined,
          },
        },
        responseType: "blob",
      },
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `productos-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error("Error al exportar CSV:", e);
    Swal.fire("Error", "No se pudo exportar el CSV. Intente nuevamente.", "error");
  } finally {
    exportando.value = false;
  }
}

//Seleccionar Todos
const selectAllBox = function (event: any) {
  if (
    productosSeleccionados.value.length < productos.value.length &&
    event.target.checked
  ) {
    productos.value.forEach((producto: any) => {
      productosSeleccionados.value.push(producto._id);
    });
  } else {
    productosSeleccionados.value = [];
  }
};

// Eliminar un Producto
function eliminarProductos(id: string, nombre: string) {
  Swal.fire({
    title: `Seguro que quieres borrar ${nombre}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(
        `${config.public.apiBase}/productos/id/${id}`,
        {
          method: "DELETE",
          body: {
            nombre,
          },
        },
      );

      if (response?.success === true) {
        getProductos();
        Swal.fire(response.message, "", "success");
      } else {
        Swal.fire(
          "Error, algo ha salido mal, intente nuevamente!",
          "",
          "success",
        );
      }
    }
  });
}

// Eliminar Productos Seleccionadas
function eliminarProductosSeleccionados() {
  Swal.fire({
    title: `Seguro que quieres borrar las productos seleccionadas?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#833ABE",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response: any = await $fetch(
        `${config.public.apiBase}/productos/`,
        {
          method: "DELETE",
          body: {
            productos: productosSeleccionados.value,
          },
        },
      );

      if (response?.success === true) {
        productosSeleccionados.value = [];
        getProductos();
        Swal.fire(response.message, "", "success");
      } else {
        Swal.fire(
          "Error, algo ha salido mal, intente nuevamente!",
          "",
          "success",
        );
      }
    }
  });
}

// Modal de stock: copia editable de los campos de inventario del producto
const stockForm: any = ref(null);
const guardandoStock = ref(false);

function abrirModalStock(producto: any) {
  const inv = producto.inventario || {};
  stockForm.value = {
    _id: producto._id,
    nombre: producto.nombre,
    gestionar_inventario: !!producto.gestionar_inventario,
    inventario: {
      ...inv,
      cantidad_producto: inv.cantidad_producto ?? 0,
      umbral_pocos_productos: inv.umbral_pocos_productos ?? 2,
      permitir_reservas: { title: inv.permitir_reservas?.title || "No permitir" },
      estado_inventario: { title: inv.estado_inventario?.title || "Hay Existencia" },
    },
  };
}

async function guardarStock() {
  guardandoStock.value = true;
  try {
    const response: any = await $fetch(
      `${config.public.apiBase}/productos/stock/${stockForm.value._id}`,
      {
        method: "PUT",
        body: {
          gestionar_inventario: stockForm.value.gestionar_inventario,
          inventario: stockForm.value.inventario,
        },
      },
    );
    if (response?.success) {
      stockForm.value = null;
      getProductos();
      Swal.fire(response.message, "", "success");
    } else {
      Swal.fire("Error", response?.message || "No se pudo actualizar el stock.", "error");
    }
  } catch (e) {
    console.error(e);
    Swal.fire("Error", "No se pudo actualizar el stock.", "error");
  } finally {
    guardandoStock.value = false;
  }
}

// Modal de precios: edición rápida de regular, oferta y mínimo
const preciosForm: any = ref(null);
const guardandoPrecios = ref(false);

function abrirModalPrecios(producto: any) {
  preciosForm.value = {
    _id: producto._id,
    nombre: producto.nombre,
    precio_regular: producto.precio_regular || 0,
    precio_oferta: producto.precio_oferta || "",
    precioMinimo: producto.precioMinimo ?? "",
  };
}

const precioVentaForm = computed(
  () => preciosForm.value?.precio_oferta || preciosForm.value?.precio_regular,
);
const errorPrecios = computed(() => {
  const f = preciosForm.value || {};
  return {
    oferta: !!f.precio_oferta && f.precio_oferta >= f.precio_regular,
    minimo: f.precioMinimo !== "" && f.precioMinimo > precioVentaForm.value,
  };
});

async function guardarPrecios() {
  guardandoPrecios.value = true;
  const f = preciosForm.value;
  try {
    const response: any = await $fetch(
      `${config.public.apiBase}/productos/precios/${f._id}`,
      {
        method: "PUT",
        body: {
          precio_regular: f.precio_regular,
          precio_oferta: f.precio_oferta || 0,
          precioMinimo: f.precioMinimo === "" ? null : f.precioMinimo,
        },
      },
    );
    if (response?.success) {
      preciosForm.value = null;
      getProductos();
      Swal.fire(response.message, "", "success");
    } else {
      Swal.fire("Error", response?.message || "No se pudo actualizar los precios.", "error");
    }
  } catch (e) {
    console.error(e);
    Swal.fire("Error", "No se pudo actualizar los precios.", "error");
  } finally {
    guardandoPrecios.value = false;
  }
}

// Helpers de la tarjeta
function descuento(p: any) {
  return p.precio_oferta && p.precio_regular
    ? Math.round((1 - p.precio_oferta / p.precio_regular) * 100)
    : 0;
}

function estadoStock(p: any) {
  if (!p.gestionar_inventario) {
    const t = p.inventario?.estado_inventario?.title;
    const variant =
      t === "Agotado" ? "danger" : t === "Se Puede Reservar" ? "warning" : "success";
    return { label: t || "Hay Existencia", variant };
  }
  const cant = p.inventario?.cantidad_producto ?? 0;
  if (cant <= 0) return { label: "Agotado", variant: "danger" };
  if (cant <= p.inventario.umbral_pocos_productos)
    return { label: "Pocas unidades", variant: "warning" };
  return { label: "En stock", variant: "success" };
}

// ponytail: escala = máx(cantidad, umbral×4) para que el umbral siempre se vea en la barra
function barra(p: any) {
  const cant = p.inventario?.cantidad_producto ?? 0;
  const umbral = p.inventario?.umbral_pocos_productos ?? 0;
  const tope = Math.max(cant, umbral * 4, 1);
  return { nivel: Math.min(100, (Math.max(cant, 0) / tope) * 100), umbral: (umbral / tope) * 100 };
}

const showOptions = function (id: any) {
  if (optActiva.value === null || optActiva.value !== id) {
    optActiva.value = id;
  } else {
    optActiva.value = null;
  }
};
</script>

<style lang="scss" scoped>
.acciones-lista {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  align-items: flex-start;
}

.filtros {
  gap: 1rem;
  flex-wrap: wrap;
  align-items: flex-end;

  .input {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    margin-bottom: 0; // anula el margin-bottom global que desalinea el último

    select {
      padding: 0.4rem;
      height: 100%;
    }
  }

  .btn {
    margin-bottom: 0;
  }
}

.seleccionar-todos {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  cursor: pointer;
}

.grid-productos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr));
  gap: 1rem;
}

.card-producto {
  display: flex;
  flex-direction: column;
  background: white;
  border: 1px solid rgba($primary, 0.15);
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:hover {
    border-color: rgba($primary, 0.5);
    box-shadow: 0 0 20px rgba($primary, 0.15);
  }

  &.seleccionado {
    border-color: $primary;
    box-shadow: 0 0 0 2px rgba($primary, 0.25);
  }

  &.oculto .card-media img {
    opacity: 0.45;
    filter: grayscale(0.6);
  }
}

.card-media {
  position: relative;
  aspect-ratio: 4 / 3;
  background: #f7f5f3;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 1rem;
  }

  .badges {
    position: absolute;
    top: 0.6rem;
    left: 0.6rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .badge {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    color: white;
  }

  .badge-oferta {
    background: $secondary;
  }

  .badge-oculto {
    background: #333;
  }

  .card-check {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
    cursor: pointer;

    input {
      margin: 0;
      accent-color: $primary;
      cursor: pointer;
    }
  }

  .card-categorias {
    position: absolute;
    bottom: 0.6rem;
    left: 0.6rem;
    right: 0.6rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .chip {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(white, 0.9);
    border: 1px solid rgba($primary, 0.3);
    color: #444;
  }
}

.card-body {
  flex: 1;
  display: grid;
  align-content: start;
  gap: 0.6rem;
  padding: 0.9rem;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 12px;
  color: #888;

  .sku {
    font-family: ui-monospace, Consolas, monospace;
    color: #333;
    background: #f3f1ef;
    padding: 1px 6px;
    border-radius: 4px;
  }
}

.card-nombre {
  margin: 0;
  font-size: 1rem;
  line-height: 1.3;
  min-height: 2.6em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-precios {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.2rem 0.6rem;
  font-variant-numeric: tabular-nums;

  .precio-actual {
    font-size: 1.4rem;
    font-weight: 700;
    color: $primary;
  }

  .precio-anterior {
    color: #999;
    text-decoration: line-through;
    font-size: 0.85rem;
  }

  .precio-minimo {
    flex-basis: 100%;
    font-size: 12px;
    color: #888;

    strong {
      color: #333;
    }
  }
}

.card-stock {
  display: grid;
  gap: 0.4rem;
  padding-top: 0.6rem;
  border-top: 1px dashed #e2ddd8;
  font-size: 13px;
  color: #777;

  strong {
    color: #222;
    font-size: 15px;
  }

  .stock-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }

  .stock-barra {
    position: relative;
    height: 6px;
    border-radius: 99px;
    background: #eee;

    i {
      display: block;
      height: 100%;
      border-radius: inherit;

      &.success { background: #00c200; }
      &.warning { background: #ffc400; }
      &.danger { background: red; }
    }

    .umbral {
      position: absolute;
      top: -2px;
      bottom: -2px;
      width: 2px;
      background: rgba(0, 0, 0, 0.35);
    }
  }
}

.card-acciones {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  border-top: 1px solid rgba($primary, 0.15);

  > * + * {
    border-left: 1px solid rgba($primary, 0.15);
  }

  // el slot de PanelStockMultitienda se envuelve en un <span>
  > span {
    display: flex;
  }

  .accion {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 0.6rem 0.2rem;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: #777;
    // <button> no hereda la fuente: así Stock/Precios/Más quedan igual que Editar/Tiendas
    font-family: inherit;
    line-height: inherit;
    font-size: 11.5px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: color 0.2s, background 0.2s;

    i {
      font-size: 15px;
    }

    // anula el hover global de <button> (sombra roja) para igualar a los <a>/<span>
    &:hover,
    &:focus {
      box-shadow: none;
    }

    &:hover {
      color: $primary;
      background: rgba($primary, 0.08);
    }
  }
}

.accion-mas {
  position: relative;
  display: flex;
}

.menu-mas {
  position: absolute;
  bottom: calc(100% + 6px);
  right: 6px;
  z-index: 10;
  display: grid;
  min-width: 170px;
  padding: 0.4rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 0 20px rgba($primary, 0.25);

  a,
  button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.7rem;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #333;
    font: inherit;
    font-size: 13px;
    text-align: left;
    text-decoration: none;
    cursor: pointer;

    &:hover,
    &:focus {
      box-shadow: none;
    }

    &:hover {
      background: rgba($primary, 0.08);
    }
  }

  .text-danger {
    color: $secondary;
  }
}

.precios-resumen {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;

  .modal-contenido {
    background: white;
    border-radius: 8px;
    padding: 2rem;
    min-width: 420px;
    max-width: 90vw;
    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);

    h3 {
      margin-bottom: 0.5rem;
    }
  }
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.5rem;
}

.text-muted {
  color: #999;
  font-size: 0.9rem;
}
</style>
