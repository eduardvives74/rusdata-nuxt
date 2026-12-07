<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Actividad de Usuarios</h1>
    </div>

    <div class="panel-box mb-2">
      <div class="filtros">
        <div class="input">
          <label>Usuario</label>
          <input type="text" v-model="filtros.usuario" placeholder="Nombre o correo" @input="debouncedBuscar" />
        </div>
        <div class="input">
          <label>Elemento</label>
          <input type="text" v-model="filtros.busqueda" placeholder="Nombre del elemento" @input="debouncedBuscar" />
        </div>
        <div class="input">
          <label>Acción</label>
          <select v-model="filtros.accion" @change="buscar">
            <option value="">Todas</option>
            <option value="crear">Creación</option>
            <option value="editar">Edición</option>
            <option value="eliminar">Eliminación</option>
          </select>
        </div>
        <div class="input">
          <label>Tipo</label>
          <select v-model="filtros.entidad" @change="buscar">
            <option value="">Todos</option>
            <option value="producto">Producto</option>
            <option value="categoria">Categoría</option>
            <option value="etiqueta">Etiqueta</option>
            <option value="atributo">Atributo</option>
            <option value="item-atributo">Valor de atributo</option>
            <option value="ingreso-stock">Ingreso de Stock</option>
            <option value="stock">Stock</option>
            <option value="cotizacion">Cotización / Documento</option>
            <option value="pedido">Pedido</option>
            <option value="pagina">Página</option>
            <option value="tienda-externa">Tienda Externa</option>
            <option value="configuracion">Configuración</option>
            <option value="usuario">Usuario</option>
            <option value="rol">Tipo de Usuario</option>
            <option value="valoracion">Valoración</option>
          </select>
        </div>
        <div class="input">
          <label>Desde</label>
          <input type="date" v-model="filtros.desde" @change="buscar" />
        </div>
        <div class="input">
          <label>Hasta</label>
          <input type="date" v-model="filtros.hasta" @change="buscar" />
        </div>
        <button class="btn btn-secondary" @click="limpiar">Limpiar</button>
      </div>
    </div>

    <div class="panel-box mb-2">
      <div class="resumen-head">
        <h2>Resumen</h2>
        <div class="input granularidad">
          <label>Agrupar por</label>
          <select v-model="granularidad" @change="cargarStats">
            <option value="dia">Día</option>
            <option value="mes">Mes</option>
          </select>
        </div>
      </div>

      <div class="contadores">
        <div class="contador total"><span>{{ stats.total }}</span><small>Total de acciones</small></div>
        <div class="contador crear"><span>{{ stats.porAccion.crear || 0 }}</span><small>Creaciones</small></div>
        <div class="contador editar"><span>{{ stats.porAccion.editar || 0 }}</span><small>Ediciones</small></div>
        <div class="contador eliminar"><span>{{ stats.porAccion.eliminar || 0 }}</span><small>Eliminaciones</small></div>
      </div>

      <p v-if="loadingStats" class="text-center mt-2">Cargando estadísticas...</p>
      <div v-else class="graficas">
        <PanelChartsActividadPorPeriodo :serie="stats.serie" :granularidad="granularidad" />
        <PanelChartsActividadPorUsuario :usuarios="stats.porUsuario" />
      </div>
    </div>

    <div class="panel-box">
      <table class="table-actividad">
        <thead>
          <tr>
            <th class="fecha">Fecha</th>
            <th class="usuario">Usuario</th>
            <th class="accion">Acción</th>
            <th class="tipo">Tipo</th>
            <th class="elemento">Elemento</th>
          </tr>
        </thead>
        <tbody v-if="loading">
          <tr><td colspan="5" class="text-center">Cargando...</td></tr>
        </tbody>
        <tbody v-else-if="actividades.length === 0">
          <tr><td colspan="5" class="text-center">Sin actividad registrada.</td></tr>
        </tbody>
        <tbody v-else>
          <tr v-for="a in actividades" :key="a._id">
            <td class="fecha">{{ formatFecha(a.fecha) }}</td>
            <td class="usuario">
              <strong>{{ a.usuarioNombre }}</strong>
              <small v-if="a.usuarioCorreo">{{ a.usuarioCorreo }}</small>
            </td>
            <td class="accion">
              <span class="badge" :class="a.accion">{{ etiquetaAccion(a.accion) }}</span>
            </td>
            <td class="tipo">{{ etiquetaEntidad(a.entidad) }}</td>
            <td class="elemento">{{ a.entidadNombre || '—' }}</td>
          </tr>
        </tbody>
      </table>

      <div class="mt-2">
        <Paginacion
          :actualPage="pagina"
          :totalPages="totalPages"
          emit="changePage"
          @changePage="cambiarPagina"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({ middleware: ["auth"], layout: "panel" });

const config = useRuntimeConfig();

const actividades = ref<any[]>([]);
const loading = ref(true);
const pagina = ref(1);
const totalPages = ref(1);

const filtros = reactive({
  usuario: "",
  busqueda: "",
  accion: "",
  entidad: "",
  desde: "",
  hasta: "",
});

const granularidad = ref("dia");
const stats = ref<any>({ serie: [], porUsuario: [], porAccion: { crear: 0, editar: 0, eliminar: 0 }, total: 0 });
const loadingStats = ref(true);

// Añade los filtros activos a un URLSearchParams (compartido por listado y stats)
function agregarFiltros(params: URLSearchParams) {
  if (filtros.usuario) params.set("usuario", filtros.usuario);
  if (filtros.busqueda) params.set("busqueda", filtros.busqueda);
  if (filtros.accion) params.set("accion", filtros.accion);
  if (filtros.entidad) params.set("entidad", filtros.entidad);
  if (filtros.desde) params.set("desde", filtros.desde);
  if (filtros.hasta) params.set("hasta", filtros.hasta);
  return params;
}

async function cargar() {
  loading.value = true;
  try {
    const params = agregarFiltros(new URLSearchParams({ pagina: String(pagina.value), porPagina: "20" }));
    const res: any = await $fetch(`${config.public.apiBase}/actividad?${params.toString()}`);
    actividades.value = res.actividades || [];
    totalPages.value = res.totalPages || 1;
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

async function cargarStats() {
  loadingStats.value = true;
  try {
    const params = agregarFiltros(new URLSearchParams({ granularidad: granularidad.value }));
    const res: any = await $fetch(`${config.public.apiBase}/actividad/estadisticas?${params.toString()}`);
    stats.value = res;
  } catch (e) {
    console.error(e);
  } finally {
    loadingStats.value = false;
  }
}

cargar();
cargarStats();

function buscar() {
  pagina.value = 1;
  cargar();
  cargarStats();
}

let t: any = null;
function debouncedBuscar() {
  clearTimeout(t);
  t = setTimeout(buscar, 400);
}

function cambiarPagina(p: number) {
  pagina.value = p;
  cargar();
}

function limpiar() {
  filtros.usuario = "";
  filtros.busqueda = "";
  filtros.accion = "";
  filtros.entidad = "";
  filtros.desde = "";
  filtros.hasta = "";
  buscar();
}

const formatFecha = (f: string) => {
  if (!f) return "—";
  const d = new Date(f);
  return d.toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" });
};

const etiquetaAccion = (a: string) =>
  ({ crear: "Creó", editar: "Editó", eliminar: "Eliminó" } as any)[a] || a;

const etiquetaEntidad = (e: string) =>
  ({
    producto: "Producto",
    categoria: "Categoría",
    etiqueta: "Etiqueta",
    atributo: "Atributo",
    "item-atributo": "Valor de atributo",
    "ingreso-stock": "Ingreso de Stock",
    stock: "Stock",
    cotizacion: "Cotización / Documento",
    pedido: "Pedido",
    pagina: "Página",
    "tienda-externa": "Tienda Externa",
    configuracion: "Configuración",
    usuario: "Usuario",
    rol: "Tipo de Usuario",
    valoracion: "Valoración",
  } as any)[e] || e;
</script>

<style lang="scss" scoped>
.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: flex-end;
  .input {
    display: flex;
    flex-direction: column;
    label { font-weight: 600; font-size: 0.85rem; }
    input, select { padding: 0.4rem; border: 1px solid #ced4da; border-radius: 4px; }
  }
}
.resumen-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 1rem;
  .granularidad {
    display: flex;
    flex-direction: column;
    label { font-weight: 600; font-size: 0.85rem; }
    select { padding: 0.4rem; border: 1px solid #ced4da; border-radius: 4px; }
  }
}
.contadores {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
  .contador {
    flex: 1;
    min-width: 140px;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 1rem;
    border-radius: 10px;
    color: white;
    span { font-size: 2rem; font-weight: 800; line-height: 1; }
    small { margin-top: 0.35rem; opacity: 0.9; }
    &.total { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    &.crear { background: #28a745; }
    &.editar { background: #ffc107; color: #333; }
    &.eliminar { background: #dc3545; }
  }
}
.graficas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  @media (max-width: 992px) {
    grid-template-columns: 1fr;
  }
}
.table-actividad {
  width: 100%;
  .fecha { width: 15%; }
  .usuario { width: 25%; text-align: left; small { display: block; color: #6c757d; } }
  .accion { width: 12%; }
  .tipo { width: 15%; }
  .elemento { width: 33%; text-align: left; }
  .badge {
    padding: 0.2rem 0.6rem; border-radius: 12px; color: white; font-size: 0.8rem;
    &.crear { background: #28a745; }
    &.editar { background: #ffc107; color: #333; }
    &.eliminar { background: #dc3545; }
  }
}
</style>
