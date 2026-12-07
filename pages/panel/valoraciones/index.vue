<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Valoraciones de Productos</h1>
      <p>
        Las valoraciones se publican en la web y en el feed de Google Merchant Center
        (<a href="/feeds/valoraciones.xml" target="_blank">/feeds/valoraciones.xml</a>) solo después de aprobarlas.
      </p>
    </div>

    <div class="panel-box mb-2">
      <div class="filtros">
        <div class="input">
          <label>Estado</label>
          <select v-model="estado" @change="buscar">
            <option value="pendiente">Pendientes</option>
            <option value="aprobada">Aprobadas</option>
            <option value="">Todas</option>
          </select>
        </div>
      </div>
    </div>

    <div class="panel-box">
      <table class="table-valoraciones">
        <thead>
          <tr>
            <th class="fecha">Fecha</th>
            <th class="producto">Producto</th>
            <th class="cliente">Cliente</th>
            <th class="calificacion">Calificación</th>
            <th class="comentario">Comentario</th>
            <th class="acciones">Acciones</th>
          </tr>
        </thead>
        <tbody v-if="loading">
          <tr><td colspan="6" class="text-center">Cargando...</td></tr>
        </tbody>
        <tbody v-else-if="valoraciones.length === 0">
          <tr><td colspan="6" class="text-center">No hay valoraciones.</td></tr>
        </tbody>
        <tbody v-else>
          <tr v-for="v in valoraciones" :key="v._id">
            <td class="fecha">{{ formatFecha(v.createdAt) }}</td>
            <td class="producto">
              <a v-if="v.producto" :href="`/producto/${v.producto.slug}`" target="_blank">{{ v.producto.nombre }}</a>
              <span v-else>Producto eliminado</span>
            </td>
            <td class="cliente">
              <strong>{{ v.nombre }}</strong>
              <small>{{ v.correo }}</small>
            </td>
            <td class="calificacion"><Rating :rating="v.calificacion" :size="14" /></td>
            <td class="comentario">
              <strong v-if="v.titulo">{{ v.titulo }}</strong>
              <p>{{ v.comentario }}</p>
            </td>
            <td class="acciones">
              <button v-if="!v.aprobada" class="btn btn-primary" @click="cambiarEstado(v, true)">Aprobar</button>
              <button v-else class="btn btn-secondary" @click="cambiarEstado(v, false)">Despublicar</button>
              <button class="btn btn-danger" @click="eliminar(v)">Eliminar</button>
            </td>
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

const valoraciones = ref<any[]>([]);
const loading = ref(true);
const pagina = ref(1);
const totalPages = ref(1);
const estado = ref("pendiente");

async function cargar() {
  loading.value = true;
  try {
    const params = new URLSearchParams({ pagina: String(pagina.value), porPagina: "20", estado: estado.value });
    const res: any = await $fetch(`${config.public.apiBase}/valoraciones?${params.toString()}`);
    valoraciones.value = res.valoraciones || [];
    totalPages.value = res.totalPages || 1;
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

cargar();

function buscar() {
  pagina.value = 1;
  cargar();
}

function cambiarPagina(p: number) {
  pagina.value = p;
  cargar();
}

async function cambiarEstado(v: any, aprobada: boolean) {
  const res: any = await $fetch(`${config.public.apiBase}/valoraciones/${v._id}`, { method: "PUT", body: { aprobada } });
  if (!res.error) cargar();
}

async function eliminar(v: any) {
  if (!confirm(`¿Eliminar la valoración de ${v.nombre}?`)) return;
  const res: any = await $fetch(`${config.public.apiBase}/valoraciones/${v._id}`, { method: "DELETE" });
  if (!res.error) cargar();
}

const formatFecha = (f: string) =>
  f ? new Date(f).toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" }) : "—";
</script>

<style lang="scss" scoped>
.filtros {
  display: flex;
  gap: 1rem;
  .input {
    display: flex;
    flex-direction: column;
    label { font-weight: 600; font-size: 0.85rem; }
    select { padding: 0.4rem; border: 1px solid #ced4da; border-radius: 4px; }
  }
}
.table-valoraciones {
  width: 100%;
  .fecha { width: 10%; }
  .producto { width: 20%; text-align: left; }
  .cliente { width: 15%; text-align: left; small { display: block; color: #6c757d; } }
  .calificacion { width: 10%; }
  .comentario { width: 30%; text-align: left; p { margin: 0.25rem 0 0; white-space: pre-line; } }
  .acciones { width: 15%; button { margin: 0.15rem; } }
}
</style>
