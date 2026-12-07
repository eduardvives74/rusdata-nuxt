<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Organizar Productos por Categoría</h1>
    </div>
    <div class="panel-box">
      <div class="organizar-layout">
        <!-- Columna izquierda: árbol de categorías -->
        <div class="categorias-panel">
          <div class="input mb-1">
            <input
              type="text"
              v-model="searchCategoria"
              placeholder="Buscar categoría..."
            />
          </div>
          <div class="arbol-scroll">
            <div v-if="cargandoCategorias" class="text-center p-1">
              Cargando...
            </div>
            <template v-else>
              <div
                v-if="!searchCategoria"
                class="sin-cat-item"
                :class="{ activa: categoriaSeleccionada?._id === 'sin-categoria' }"
                @click="seleccionarCategoria(SIN_CATEGORIA)"
              >
                <span class="expand-placeholder"></span>
                <i class="fas fa-tag sin-cat-icon"></i>
                <span>Sin categoría</span>
              </div>
              <div
                v-if="categoriasFiltradas.length === 0"
                class="text-center p-1 text-muted"
              >
                Sin resultados
              </div>
              <PanelOrganizarCategoriaItem
                v-for="cat in categoriasFiltradas"
                :key="cat._id"
                :categoria="cat"
                :nivel="0"
                :categoriaSeleccionadaId="categoriaSeleccionada?._id?.toString()"
                :expandirIds="expandirIds"
                :conteos="conteos"
                @seleccionar="seleccionarCategoria"
              />
            </template>
          </div>
        </div>

        <!-- Columna derecha: productos -->
        <div class="productos-panel">
          <div v-if="!categoriaSeleccionada" class="empty-state">
            <i class="fas fa-sitemap"></i>
            <p>Selecciona una categoría para ver y organizar sus productos</p>
          </div>

          <template v-else>
            <div class="productos-cabecera">
              <h2>{{ categoriaSeleccionada.nombre }}</h2>
              <div class="acciones-cabecera">
                <transition name="fade-in-fast" mode="out-in">
                  <button
                    v-if="productosSeleccionados.length > 0"
                    @click="abrirModalMover"
                    class="btn btn-alt"
                  >
                    <i class="fas fa-arrows-alt"></i>
                    Mover {{ productosSeleccionados.length }}
                    {{ productosSeleccionados.length === 1 ? "producto" : "productos" }}
                  </button>
                </transition>
                <button
                  @click="guardarOrden"
                  class="btn"
                  :disabled="!ordenModificado || guardandoOrden"
                >
                  <i class="fas fa-save"></i>
                  {{ guardandoOrden ? "Guardando..." : "Guardar orden" }}
                </button>
              </div>
            </div>

            <div class="productos-toolbar">
              <span class="productos-total">
                <template v-if="!cargandoProductos && totalProductos > 0">
                  {{ totalProductos }} producto{{ totalProductos !== 1 ? 's' : '' }} en total
                </template>
              </span>
              <div class="por-pagina">
                <label>Por página:</label>
                <select :value="porPagina" @change="onCambiarPorPagina" class="select-por-pagina">
                  <option :value="20">20</option>
                  <option :value="50">50</option>
                  <option :value="100">100</option>
                  <option :value="200">200</option>
                </select>
              </div>
            </div>

            <div v-if="cargandoProductos" class="text-center p-2">
              Cargando productos...
            </div>
            <div v-else-if="errorProductos" class="error-productos">
              <i class="fas fa-exclamation-triangle"></i>
              {{ errorProductos }}
              <button class="btn-alt ml-1" @click="cargarProductos">Reintentar</button>
            </div>
            <div
              v-else-if="productosOrdenados.length === 0"
              class="empty-state small"
            >
              <p>No hay productos en esta categoría</p>
            </div>
            <div v-else class="productos-lista">
              <div class="productos-header">
                <span class="col-drag"></span>
                <span class="col-check">
                  <input type="checkbox" @change="toggleSelectAll" />
                </span>
                <span class="col-img"></span>
                <span class="col-nombre">Producto</span>
                <span class="col-sku">SKU</span>
                <span class="col-precio">Precio</span>
                <span class="col-acciones"></span>
              </div>

              <VueDraggable
                v-model="productosOrdenados"
                handle=".drag-handle"
                ghost-class="ghost"
                :animation="150"
                @end="onReorder"
              >
                <div
                  v-for="producto in productosOrdenados"
                  :key="producto._id"
                  class="producto-row"
                >
                  <span
                    class="col-drag drag-handle"
                    title="Arrastrar para reordenar"
                  >
                    <i class="fas fa-grip-vertical"></i>
                  </span>
                  <span class="col-check">
                    <input
                      type="checkbox"
                      :value="producto._id"
                      v-model="productosSeleccionados"
                    />
                  </span>
                  <span class="col-img">
                    <img
                      :src="producto.imagenPrincipal?.url || '/img/placeholder.webp'"
                      :alt="producto.nombre"
                    />
                  </span>
                  <span class="col-nombre">{{ producto.nombre }}</span>
                  <span class="col-sku">{{ producto.sku }}</span>
                  <span class="col-precio">
                    {{
                      $USD(
                        producto.precio_oferta && producto.precio_oferta > 0
                          ? producto.precio_oferta
                          : producto.precio_regular
                      )
                    }}
                  </span>
                  <span class="col-acciones">
                    <button
                      v-if="categoriaSeleccionada?._id !== 'sin-categoria'"
                      class="btn-alt btn-quitar"
                      @click="quitarDeCategoria([producto._id])"
                      title="Quitar de esta categoría"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                  </span>
                </div>
              </VueDraggable>
            </div>

            <div v-if="totalPaginas > 1 && !cargandoProductos" class="paginacion">
              <button
                class="btn-pag"
                :disabled="paginaActual === 1"
                @click="irAPagina(paginaActual - 1)"
              >
                <i class="fas fa-chevron-left"></i>
              </button>
              <span class="pag-info">Página {{ paginaActual }} de {{ totalPaginas }}</span>
              <button
                class="btn-pag"
                :disabled="paginaActual === totalPaginas"
                @click="irAPagina(paginaActual + 1)"
              >
                <i class="fas fa-chevron-right"></i>
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- Modal Mover/Agregar -->
    <transition name="fade-in" mode="out-in">
      <div
        v-if="modalMoverVisible"
        class="modal-overlay"
        @click.self="modalMoverVisible = false"
      >
        <div class="modal-contenido">
          <h3>Mover / Agregar productos a categoría</h3>
          <p class="text-muted mb-1">
            {{ productosSeleccionados.length }}
            {{ productosSeleccionados.length === 1 ? "producto seleccionado" : "productos seleccionados" }}
          </p>
          <div class="opciones-accion mb-2">
            <div
              class="opcion-radio"
              :class="{ seleccionada: accionMover === 'mover' }"
              @click="accionMover = 'mover'"
            >
              <input type="radio" v-model="accionMover" value="mover" class="radio-input" />
              <div class="opcion-texto">
                <strong>Mover</strong>
                <span class="text-muted">
                  — quita de "{{ categoriaSeleccionada?.nombre }}" y agrega a la nueva
                </span>
              </div>
            </div>
            <div
              class="opcion-radio"
              :class="{ seleccionada: accionMover === 'agregar' }"
              @click="accionMover = 'agregar'"
            >
              <input type="radio" v-model="accionMover" value="agregar" class="radio-input" />
              <div class="opcion-texto">
                <strong>Agregar</strong>
                <span class="text-muted">
                  — conserva la categoría actual y añade la nueva
                </span>
              </div>
            </div>
          </div>
          <div class="input mb-2">
            <label>Categoría destino</label>
            <PanelSelectCategoriasAnidadas
              :categories="categorias"
              v-model="categoriaDestino"
            />
          </div>
          <div class="modal-footer">
            <button @click="modalMoverVisible = false" class="btn-alt">
              Cancelar
            </button>
            <button
              @click="confirmarMover"
              class="btn"
              :disabled="!categoriaDestino || ejecutandoMover"
            >
              {{ ejecutandoMover ? "Procesando..." : "Confirmar" }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import { VueDraggable } from "vue-draggable-plus";
import Swal from "sweetalert2";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();

const SIN_CATEGORIA = { _id: 'sin-categoria', nombre: 'Sin categoría', slug: '' };

// ─── Categorías ───────────────────────────────────────────────────────────────
const categorias = ref<any[]>([]);
const cargandoCategorias = ref(true);
const searchCategoria = ref("");
const conteos = ref<Record<string, number>>({});

async function getCategorias() {
  cargandoCategorias.value = true;
  try {
    const [data, conteosData]: [any, any] = await Promise.all([
      $fetch(`${config.public.apiBase}/productos/categorias/anidadas?panel=true`),
      $fetch(`${config.public.apiBase}/productos/categorias/conteos`),
    ]);
    categorias.value = data;
    conteos.value = conteosData || {};
  } finally {
    cargandoCategorias.value = false;
  }
}

function filterCats(cats: any[], term: string): any[] {
  if (!term) return cats;
  const t = term.toLowerCase();
  return cats.reduce((acc: any[], cat: any) => {
    const match =
      cat.nombre?.toLowerCase().includes(t) ||
      cat.slug?.toLowerCase().includes(t);
    const filteredChildren = filterCats(cat.childrens || [], term);
    if (match) {
      acc.push({ ...cat, childrens: cat.childrens || [] });
    } else if (filteredChildren.length > 0) {
      acc.push({ ...cat, childrens: filteredChildren });
    }
    return acc;
  }, []);
}

const categoriasFiltradas = computed(() =>
  filterCats(categorias.value, searchCategoria.value.trim())
);

// ─── Seleccionar categoría + auto-expand ─────────────────────────────────────
const categoriaSeleccionada = ref<any>(SIN_CATEGORIA);
const expandirIds = ref<Set<string>>(new Set());

function calcularAncestros(cats: any[], targetId: string): string[] {
  for (const cat of cats) {
    if (cat._id?.toString() === targetId) return [];
    if (cat.childrens?.length) {
      const sub = calcularAncestros(cat.childrens, targetId);
      if (sub !== null) return [cat._id?.toString(), ...sub];
    }
  }
  return null as any;
}

async function seleccionarCategoria(cat: any) {
  if (ordenModificado.value) {
    const { isConfirmed } = await Swal.fire({
      title: "¿Cambiar de categoría?",
      text: "Tienes cambios de orden sin guardar que se perderán.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Cambiar de todas formas",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
  }
  categoriaSeleccionada.value = cat;
  productosSeleccionados.value = [];
  ordenModificado.value = false;
  paginaActual.value = 1;

  // Expande todos los ancestros de la categoría seleccionada
  const ancestros = calcularAncestros(categorias.value, cat._id?.toString()) || [];
  expandirIds.value = new Set([cat._id?.toString(), ...ancestros]);

  await cargarProductos();
}

// ─── Productos ────────────────────────────────────────────────────────────────
const productosOrdenados = ref<any[]>([]);
const cargandoProductos = ref(false);
const errorProductos = ref("");
const productosSeleccionados = ref<string[]>([]);
const ordenModificado = ref(false);
const guardandoOrden = ref(false);

// ─── Paginación ───────────────────────────────────────────────────────────────
const porPagina = ref(50);
const paginaActual = ref(1);
const totalPaginas = ref(1);
const totalProductos = ref(0);
const ordenCompleto = ref<string[]>([]);

async function cargarProductos() {
  if (!categoriaSeleccionada.value) return;
  cargandoProductos.value = true;
  errorProductos.value = "";
  productosOrdenados.value = [];

  try {
    const esSinCategoria = categoriaSeleccionada.value._id === 'sin-categoria';
    const baseParams = `panel=true&pagina=${paginaActual.value}&porPagina=${porPagina.value}`;
    const url = esSinCategoria
      ? `${config.public.apiBase}/productos?${baseParams}&sinCategoria=true`
      : `${config.public.apiBase}/productos?${baseParams}` +
        `&categoriaSlug=${encodeURIComponent(categoriaSeleccionada.value.slug)}` +
        `&categoriaId=${encodeURIComponent(categoriaSeleccionada.value._id?.toString() || "")}`;

    const productosData: any = await $fetch(url, { method: "GET" });

    productosOrdenados.value = productosData?.productos || [];
    totalProductos.value = productosData?.totalProductos || 0;
    totalPaginas.value = productosData?.totalPages || 1;
    ordenCompleto.value = productosData?.ordenCompleto || [];
  } catch (err) {
    console.error("Error al cargar productos:", err);
    errorProductos.value = "No se pudieron cargar los productos. Intenta nuevamente.";
  } finally {
    cargandoProductos.value = false;
  }
}

function onReorder() {
  ordenModificado.value = true;
}

async function guardarOrden() {
  if (!categoriaSeleccionada.value || !ordenModificado.value) return;
  guardandoOrden.value = true;
  try {
    const start = (paginaActual.value - 1) * porPagina.value;
    const paginaIds = productosOrdenados.value.map((p: any) => p._id?.toString());
    const ordenActualizado = [
      ...ordenCompleto.value.slice(0, start),
      ...paginaIds,
      ...ordenCompleto.value.slice(start + paginaIds.length),
    ];

    const res: any = await $fetch(
      `${config.public.apiBase}/productos/orden-en-categoria`,
      {
        method: "POST",
        body: { categoriaId: categoriaSeleccionada.value._id, orden: ordenActualizado },
      }
    );
    if (res?.success) {
      ordenCompleto.value = ordenActualizado;
      ordenModificado.value = false;
      Swal.fire("Orden guardado", "", "success");
    }
  } finally {
    guardandoOrden.value = false;
  }
}

async function irAPagina(page: number) {
  if (page < 1 || page > totalPaginas.value || page === paginaActual.value) return;
  if (ordenModificado.value) {
    const { isConfirmed } = await Swal.fire({
      title: "¿Cambiar de página?",
      text: "Tienes cambios de orden sin guardar que se perderán.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Cambiar de todas formas",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    ordenModificado.value = false;
  }
  paginaActual.value = page;
  productosSeleccionados.value = [];
  await cargarProductos();
}

async function onCambiarPorPagina(e: Event) {
  const nuevo = parseInt((e.target as HTMLSelectElement).value);
  if (ordenModificado.value) {
    const { isConfirmed } = await Swal.fire({
      title: "¿Cambiar paginación?",
      text: "Tienes cambios de orden sin guardar que se perderán.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Cambiar de todas formas",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    ordenModificado.value = false;
  }
  porPagina.value = nuevo;
  paginaActual.value = 1;
  productosSeleccionados.value = [];
  await cargarProductos();
}

// ─── Selección ────────────────────────────────────────────────────────────────
function toggleSelectAll(e: any) {
  if (e.target.checked) {
    productosSeleccionados.value = productosOrdenados.value.map((p: any) =>
      p._id?.toString()
    );
  } else {
    productosSeleccionados.value = [];
  }
}

// ─── Helpers de árbol de categorías ──────────────────────────────────────────
function getCategoryChain(cats: any[], targetId: string): any[] | null {
  for (const cat of cats) {
    if (cat._id?.toString() === targetId) return [cat];
    if (cat.childrens?.length) {
      const sub = getCategoryChain(cat.childrens, targetId);
      if (sub !== null) return [cat, ...sub];
    }
  }
  return null;
}

function findCategoryNode(cats: any[], targetId: string): any | null {
  for (const cat of cats) {
    if (cat._id?.toString() === targetId) return cat;
    if (cat.childrens?.length) {
      const found = findCategoryNode(cat.childrens, targetId);
      if (found) return found;
    }
  }
  return null;
}

function getAllDescendantIds(cat: any): string[] {
  if (!cat.childrens?.length) return [];
  const ids: string[] = [];
  for (const child of cat.childrens) {
    ids.push(child._id?.toString());
    ids.push(...getAllDescendantIds(child));
  }
  return ids;
}

function buildIdsAEliminar(categoriaId: string): string[] {
  const chain = getCategoryChain(categorias.value, categoriaId) || [];
  const ancestorIds = chain.slice(0, -1).map((c: any) => c._id?.toString());
  const node = findCategoryNode(categorias.value, categoriaId);
  const descendantIds = node ? getAllDescendantIds(node) : [];
  return [categoriaId, ...ancestorIds, ...descendantIds];
}

// ─── Mover / Quitar productos ─────────────────────────────────────────────────
const modalMoverVisible = ref(false);
const accionMover = ref<"mover" | "agregar">("mover");
const categoriaDestino = ref<any>(null);
const ejecutandoMover = ref(false);

function abrirModalMover() {
  categoriaDestino.value = null;
  accionMover.value = "mover";
  modalMoverVisible.value = true;
}

async function confirmarMover() {
  if (!categoriaDestino.value) return;
  ejecutandoMover.value = true;
  try {
    const destinoId = categoriaDestino.value._id?.toString();
    const categoriasAAgregar = getCategoryChain(categorias.value, destinoId) || [categoriaDestino.value];

    const origenId = categoriaSeleccionada.value._id?.toString();
    const esSinCategoria = origenId === 'sin-categoria';
    const idsAEliminar = (accionMover.value === "mover" && !esSinCategoria)
      ? buildIdsAEliminar(origenId)
      : undefined;

    const res: any = await $fetch(
      `${config.public.apiBase}/productos/mover-categoria`,
      {
        method: "POST",
        body: {
          productosIds: productosSeleccionados.value,
          categoriasAAgregar,
          idsAEliminar,
          accion: accionMover.value,
        },
      }
    );
    if (res?.success) {
      modalMoverVisible.value = false;
      productosSeleccionados.value = [];
      Swal.fire("Listo", res.message, "success");
      await cargarProductos();
    } else {
      Swal.fire("Error", res?.message || "Algo ha salido mal", "error");
    }
  } finally {
    ejecutandoMover.value = false;
  }
}

async function quitarDeCategoria(ids: string[]) {
  const { isConfirmed } = await Swal.fire({
    title: "Quitar de la categoría",
    text: `¿Quitar ${ids.length === 1 ? "este producto" : `${ids.length} productos`} de "${categoriaSeleccionada.value?.nombre}"?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, quitar",
    confirmButtonColor: "#d33",
    cancelButtonText: "Cancelar",
  });
  if (!isConfirmed) return;

  const origenId = categoriaSeleccionada.value._id?.toString();
  const idsAEliminar = buildIdsAEliminar(origenId);

  const res: any = await $fetch(
    `${config.public.apiBase}/productos/mover-categoria`,
    {
      method: "POST",
      body: {
        productosIds: ids,
        idsAEliminar,
        accion: "quitar",
      },
    }
  );

  if (res?.success) {
    Swal.fire("Listo", res.message, "success");
    await cargarProductos();
  }
}

// ─── Init ─────────────────────────────────────────────────────────────────────
getCategorias();
cargarProductos();
</script>

<style lang="scss" scoped>
.sin-cat-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  user-select: none;
  margin-bottom: 0.5rem;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 0.6rem;

  &:hover {
    background: #f5f0fb;
  }

  &.activa {
    background: $primary;
    color: white;
    font-weight: 600;
  }

  .sin-cat-icon {
    font-size: 0.75rem;
    opacity: 0.7;
  }

  .expand-placeholder {
    display: inline-block;
    width: 1.2rem;
    flex-shrink: 0;
  }
}

.organizar-layout {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
  min-height: 70vh;
}

.categorias-panel {
  width: 260px;
  flex-shrink: 0;
  border-right: 1px solid #e0e0e0;
  padding-right: 1rem;

  .arbol-scroll {
    max-height: 75vh;
    overflow-y: auto;
    padding-right: 0.25rem;
  }
}

.productos-panel {
  flex: 1;
  min-width: 0;
}

.productos-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  gap: 1rem;

  h2 {
    margin: 0;
  }

  .acciones-cabecera {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: #999;
  font-size: 1rem;

  i {
    font-size: 2.5rem;
    margin-bottom: 1rem;
  }

  &.small {
    padding: 2rem;
    i {
      font-size: 1.5rem;
    }
  }
}

.productos-lista {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  overflow: hidden;

  .productos-header {
    display: flex;
    align-items: center;
    padding: 0.6rem 0.75rem;
    font-weight: 600;
    font-size: 0.82rem;
    border-bottom: 2px solid #e0e0e0;
    background: #fafafa;
    color: #555;
  }

  .producto-row {
    display: flex;
    align-items: center;
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid #f0f0f0;
    background: white;
    transition: background 0.15s;

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      background: #faf6ff;
    }
  }

  .col-drag {
    width: 2rem;
    text-align: center;
    color: #ccc;
    cursor: grab;
    flex-shrink: 0;

    &:active {
      cursor: grabbing;
    }

    &:hover {
      color: $primary;
    }
  }

  .col-check {
    width: 2rem;
    text-align: center;
    flex-shrink: 0;
  }

  .col-img {
    width: 3.5rem;
    flex-shrink: 0;

    img {
      width: 2.5rem;
      height: 2.5rem;
      object-fit: cover;
      border-radius: 4px;
      border: 1px solid #eee;
    }
  }

  .col-nombre {
    flex: 1;
    font-size: 0.9rem;
    padding: 0 0.5rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .col-sku {
    width: 9rem;
    font-size: 0.8rem;
    color: #999;
    flex-shrink: 0;
  }

  .col-precio {
    width: 7rem;
    font-size: 0.9rem;
    font-weight: 500;
    text-align: right;
    padding-right: 0.75rem;
    flex-shrink: 0;
  }

  .col-acciones {
    width: 3rem;
    text-align: center;
    flex-shrink: 0;
  }

  .btn-quitar {
    font-size: 0.75rem;
    padding: 0.2rem 0.4rem;
    color: #d33;
    border-color: #d33;

    &:hover {
      background: #d33;
      color: white;
    }
  }
}

.ghost {
  opacity: 0.4;
  background: #f0e6ff !important;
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

.opciones-accion {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;

  .opcion-radio {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: pointer;
    padding: 0.75rem;
    border-radius: 4px;
    border: 2px solid #e0e0e0;
    transition: border-color 0.15s, background 0.15s;

    &:hover {
      background: #faf6ff;
      border-color: $primary;
    }

    &.seleccionada {
      border-color: $primary;
      background: #faf6ff;
    }

    .radio-input {
      width: 18px !important;
      height: 18px !important;
      min-width: 18px;
      flex-shrink: 0;
      cursor: pointer;
      margin: 0 !important;
      padding: 0 !important;
    }

    .opcion-texto {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      font-size: 0.9rem;

      span {
        font-size: 0.82rem;
      }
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

.error-productos {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 6px;
  color: #856404;
  font-size: 0.9rem;

  i {
    flex-shrink: 0;
  }
}

.ml-1 {
  margin-left: 0.5rem;
}

.productos-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.85rem;
  color: #666;

  .productos-total {
    font-weight: 500;
  }

  .por-pagina {
    display: flex;
    align-items: center;
    gap: 0.5rem;

    label {
      color: #666;
    }

    .select-por-pagina {
      padding: 0.25rem 0.5rem;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 0.85rem;
      cursor: pointer;
      background: white;

      &:focus {
        outline: none;
        border-color: $primary;
      }
    }
  }
}

.paginacion {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e0e0e0;

  .btn-pag {
    background: white;
    border: 1px solid #ccc;
    border-radius: 4px;
    padding: 0.35rem 0.75rem;
    cursor: pointer;
    font-size: 0.85rem;
    transition: all 0.15s;
    color: $primary;

    &:hover:not(:disabled) {
      background: $primary;
      color: white;
      border-color: $primary;
    }

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  }

  .pag-info {
    font-size: 0.9rem;
    color: #555;
    font-weight: 500;
    min-width: 120px;
    text-align: center;
  }
}
</style>
