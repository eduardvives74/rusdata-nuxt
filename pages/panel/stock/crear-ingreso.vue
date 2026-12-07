<template>
  <form @submit.prevent="guardarIngreso()">
    <div class="panel-box mb-2">
      <div class="d-flex justify-between align-center">
        <h1>Nuevo Ingreso de Stock</h1>
        <NuxtLink to="/panel/stock" class="btn-alt">
          <i class="fa fa-arrow-left"></i> Volver
        </NuxtLink>
      </div>
    </div>

    <!-- LOADER -->
    <Loading :visible="cargando" />

    <!-- INFORMACIÓN DEL PROVEEDOR -->
    <div class="panel-box mb-2">
      <div class="d-flex">
        <div class="col-12 mb-2">
          <h2>Información del Proveedor</h2>
        </div>

        <!-- Buscar proveedor existente -->
        <div class="col-8 mb-2">
          <div class="input">
            <label>Buscar proveedor (nombre o RUC en registros anteriores)</label>
            <vue-select
              label="label"
              :filterable="false"
              :options="opcionesProveedores"
              @search="onSearchProveedor"
              v-model="proveedorSeleccionado"
              @option:selected="seleccionarProveedor"
              placeholder="Escribe nombre o RUC para buscar..."
            >
              <template #no-options>Escribe para buscar proveedores anteriores...</template>
              <template #option="{ nombre, ruc, total_compras }">
                <div class="d-flex align-center gap-1">
                  <div>
                    <strong>{{ nombre || 'Sin nombre' }}</strong>
                    <br />
                    <small>RUC: {{ ruc || '-' }} | Compras anteriores: {{ total_compras }}</small>
                  </div>
                </div>
              </template>
            </vue-select>
          </div>
        </div>

        <!-- Consultar RUC por API -->
        <div class="col-4 mb-2">
          <div class="input">
            <label>Consultar RUC (SUNAT)</label>
            <div class="d-flex gap-1">
              <input
                type="text"
                v-model="rucConsulta"
                placeholder="Ingrese RUC"
                maxlength="11"
              />
              <button
                type="button"
                @click.prevent="consultarRuc"
                :disabled="consultandoRuc || !rucConsulta || rucConsulta.length !== 11"
              >
                <i class="fa fa-search" v-if="!consultandoRuc"></i>
                <i class="fa fa-spinner fa-spin" v-else></i>
                Buscar
              </button>
            </div>
          </div>
        </div>

        <div class="col-4">
          <div class="input">
            <label for="proveedorNombre">Nombre del Proveedor</label>
            <input
              type="text"
              id="proveedorNombre"
              v-model="proveedor.nombre"
              placeholder="Nombre del proveedor"
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input">
            <label for="proveedorRuc">RUC</label>
            <input
              type="text"
              id="proveedorRuc"
              v-model="proveedor.ruc"
              placeholder="RUC del proveedor"
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input">
            <label for="proveedorContacto">Contacto</label>
            <input
              type="text"
              id="proveedorContacto"
              v-model="proveedor.contacto"
              placeholder="Teléfono o email"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- DATOS DEL COMPROBANTE -->
    <div class="panel-box mb-2">
      <div class="d-flex">
        <div class="col-12 mb-2">
          <h2>Datos del Comprobante</h2>
        </div>
        <div class="col-3">
          <div class="input">
            <label for="fechaIngreso">Fecha de Ingreso</label>
            <input type="date" id="fechaIngreso" v-model="fechaIngreso" />
          </div>
        </div>
        <div class="col-3">
          <div class="input">
            <label for="tipoComprobante">Tipo de Comprobante</label>
            <select v-model="tipoComprobante" id="tipoComprobante">
              <option value="">Seleccionar...</option>
              <option value="FACTURA">Factura</option>
              <option value="BOLETA">Boleta</option>
              <option value="GUIA_REMISION">Guía de Remisión</option>
              <option value="NOTA_VENTA">Nota de Venta</option>
              <option value="OTRO">Otro</option>
            </select>
          </div>
        </div>
        <div class="col-3">
          <div class="input">
            <label for="numeroComprobante">N° Comprobante</label>
            <input
              type="text"
              id="numeroComprobante"
              v-model="numeroComprobante"
              placeholder="Ej: F001-00001"
            />
          </div>
        </div>
        <div class="col-3">
          <div class="input">
            <label for="moneda">Moneda</label>
            <select v-model="moneda" id="moneda">
              <option value="PEN">Soles (S/)</option>
              <option value="USD">Dólares ($)</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- IMÁGENES DEL DOCUMENTO DE COMPRA -->
    <div class="panel-box mb-2">
      <div class="d-flex">
        <div class="col-12 mb-2">
          <h2>Imágenes del Documento (opcional)</h2>
        </div>
        <div class="col-12 mb-2">
          <div class="input">
            <label for="imagenesDocumento">Factura / boleta del proveedor</label>
            <input type="file" id="imagenesDocumento" accept="image/*" multiple @change="agregarImagenes" />
          </div>
        </div>
        <div class="col-12 d-flex gap-1" v-if="imagenesDocumento.length">
          <div v-for="(img, index) in imagenesDocumento" :key="img.url" class="doc-thumb">
            <a :href="img.url" target="_blank"><img :src="img.url" alt="Documento" /></a>
            <button type="button" class="btn btn-danger btn-sm" title="Quitar" @click.prevent="quitarImagen(index)">
              <i class="fa fa-times"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- BÚSQUEDA Y SELECCIÓN DE PRODUCTOS -->
    <div class="panel-box mb-2">
      <div class="d-flex">
        <div class="col-12 mb-2">
          <h2>Productos</h2>
        </div>

        <div class="col-12 mb-2">
          <label class="mb-1 d-block">Buscar producto por nombre, SKU, SKU compatible o código</label>
          <vue-select
            label="nombre"
            :filterable="false"
            :options="optionsProductos"
            @search="onSearch"
            v-model="productoSeleccionado"
          >
            <template #no-options>Escribe para buscar productos...</template>
            <template
              #option="{
                nombre,
                imagenPrincipal,
                sku,
                precio_regular,
              }"
            >
              <div class="d-flex align-center gap-1">
                <img
                  class="select-img"
                  :src="imagenPrincipal !== undefined ? imagenPrincipal.url || imagenPrincipal : ''"
                />
                <div>
                  <strong>{{ nombre }}</strong>
                  <br />
                  <small>SKU: {{ sku || '-' }} | Precio: ${{ precio_regular }}</small>
                </div>
              </div>
            </template>
          </vue-select>
        </div>

        <div class="col-12 mb-2">
          <button type="button" @click.prevent="agregarProducto()">
            <i class="fa-solid fa-plus"></i> Agregar Producto
          </button>
        </div>

        <!-- TABLA DE ITEMS -->
        <div class="col-12">
          <table class="tabla-productos my-2">
            <thead>
              <tr>
                <th></th>
                <th>Producto</th>
                <th>SKU</th>
                <th>Cantidad</th>
                <th>Precio Compra</th>
                <th>Precio Venta</th>
                <th>Precio Mínimo</th>
                <th>Ganancia Unit.</th>
                <th>Subtotal Compra</th>
                <th>Ganancia Total</th>
                <th>Notas</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in items" :key="index">
                <td>
                  <img
                    v-if="item.imagenPrincipal"
                    :src="typeof item.imagenPrincipal === 'object' ? item.imagenPrincipal.url : item.imagenPrincipal"
                    :alt="item.nombre"
                    class="item-img"
                  />
                </td>
                <td>
                  <strong>{{ item.nombre }}</strong>
                  <br />
                  <small>{{ item.codigo_interno || '' }}</small>
                </td>
                <td>
                  {{ item.sku || '-' }}
                  <br />
                  <small>{{ item.sku_compatibilidad || '' }}</small>
                </td>
                <td>
                  <input
                    type="number"
                    v-model.number="item.cantidad"
                    min="1"
                    class="input-sm"
                    @input="recalcularItem(index)"
                  />
                </td>
                <td>
                  <div class="input-w-icon">
                    <span class="icon">{{ moneda === 'PEN' ? 'S/' : '$' }}</span>
                    <input
                      type="number"
                      v-model.number="item.precio_compra"
                      step="0.01"
                      min="0"
                      class="input-sm"
                      @input="recalcularItem(index)"
                    />
                  </div>
                </td>
                <td>
                  <div class="input-w-icon">
                    <span class="icon">{{ moneda === 'PEN' ? 'S/' : '$' }}</span>
                    <input
                      type="number"
                      v-model.number="item.precio_venta"
                      step="0.01"
                      min="0"
                      class="input-sm"
                      @input="recalcularItem(index)"
                    />
                  </div>
                </td>
                <td>
                  <div class="input-w-icon">
                    <span class="icon">$</span>
                    <input
                      type="number"
                      v-model.number="item.precio_minimo"
                      step="0.01"
                      min="0"
                      class="input-sm"
                      title="Actualiza el precio mínimo del producto"
                    />
                  </div>
                </td>
                <td class="text-right">
                  <span :class="item.ganancia_unitaria >= 0 ? 'text-success' : 'text-danger'">
                    {{ simboloMoneda }}{{ item.ganancia_unitaria?.toFixed(2) }}
                  </span>
                </td>
                <td class="text-right">
                  {{ simboloMoneda }}{{ item.subtotal_compra?.toFixed(2) }}
                </td>
                <td class="text-right">
                  <span :class="item.ganancia_total >= 0 ? 'text-success' : 'text-danger'">
                    {{ simboloMoneda }}{{ item.ganancia_total?.toFixed(2) }}
                  </span>
                </td>
                <td>
                  <input
                    type="text"
                    v-model="item.notas"
                    placeholder="Notas..."
                    class="input-sm"
                  />
                </td>
                <td>
                  <button
                    type="button"
                    class="btn btn-danger btn-sm"
                    @click.prevent="quitarItem(index)"
                  >
                    <i class="fa fa-trash"></i>
                  </button>
                </td>
              </tr>

              <tr v-if="items.length === 0">
                <td colspan="12" class="text-center py-2">
                  No hay productos agregados. Busca y agrega productos arriba.
                </td>
              </tr>

              <!-- TOTALS -->
              <tr v-if="items.length > 0" class="totals-row">
                <td colspan="8" class="text-right"><strong>Total Compra:</strong></td>
                <td colspan="1" class="text-right">
                  <strong>{{ simboloMoneda }}{{ totalCompra.toFixed(2) }}</strong>
                </td>
                <td class="text-right">
                  <strong :class="gananciaEstimada >= 0 ? 'text-success' : 'text-danger'">
                    {{ simboloMoneda }}{{ gananciaEstimada.toFixed(2) }}
                  </strong>
                </td>
                <td colspan="2"></td>
              </tr>
              <tr v-if="items.length > 0" class="totals-row">
                <td colspan="8" class="text-right"><strong>Total Items:</strong></td>
                <td class="text-right"><strong>{{ totalItems }}</strong></td>
                <td colspan="3"></td>
              </tr>
              <tr v-if="items.length > 0" class="totals-row">
                <td colspan="8" class="text-right"><strong>Total Unidades:</strong></td>
                <td class="text-right"><strong>{{ totalUnidades }}</strong></td>
                <td colspan="3"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- OBSERVACIONES -->
    <div class="panel-box mb-2">
      <div class="d-flex">
        <div class="col-12 mb-2">
          <h2>Observaciones</h2>
        </div>
        <div class="col-12">
          <div class="input">
            <textarea
              v-model="observaciones"
              rows="3"
              placeholder="Observaciones adicionales sobre este ingreso..."
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBMIT -->
    <div class="panel-box">
      <div class="d-flex justify-end">
        <button type="submit" class="btn" :disabled="cargando || items.length === 0">
          <i class="fa fa-save"></i> Guardar Ingreso de Stock
        </button>
      </div>
    </div>
  </form>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();
const router = useRouter();

const cargando = ref(false);

// Proveedor
const proveedor = ref({
  nombre: "",
  ruc: "",
  contacto: "",
});

// Provider search from previous records
const opcionesProveedores = ref<any[]>([]);
const proveedorSeleccionado = ref<any>(null);

const searchProveedorFunction = async (loading: any, term: string) => {
  try {
    const response: any = await axios(
      `${config.public.apiBase}/stock/proveedores?busqueda=${encodeURIComponent(term)}`,
      { method: "GET" }
    );
    opcionesProveedores.value = (response.data.proveedores || []).map((p: any) => ({
      ...p,
      label: `${p.nombre || 'Sin nombre'} - RUC: ${p.ruc || '-'}`,
    }));
  } catch (err) {
    console.error(err);
    opcionesProveedores.value = [];
  }
  loading(false);
};

const onSearchProveedor = (search: string, loading: any) => {
  if (search.length > 1) {
    loading(true);
    searchProveedorFunction(loading, search);
  }
};

function seleccionarProveedor(option: any) {
  if (option) {
    proveedor.value.nombre = option.nombre || "";
    proveedor.value.ruc = option.ruc || "";
    proveedor.value.contacto = option.contacto || "";
  }
}

// RUC API consultation
const rucConsulta = ref("");
const consultandoRuc = ref(false);

async function consultarRuc() {
  if (!rucConsulta.value || rucConsulta.value.length !== 11) {
    Swal.fire("Atención", "Ingrese un RUC válido de 11 dígitos.", "warning");
    return;
  }

  consultandoRuc.value = true;

  try {
    // First try to find in client DB
    let encontrado = false;
    try {
      const clienteResponse: any = await axios(
        `${config.public.apiBase}/cliente/ruc/${rucConsulta.value}`,
        { method: "GET" }
      );
      if (!clienteResponse.data.error && clienteResponse.data.nombre) {
        proveedor.value.nombre = clienteResponse.data.nombre || "";
        proveedor.value.ruc = rucConsulta.value;
        proveedor.value.contacto = clienteResponse.data.telefono || clienteResponse.data.correo || "";
        encontrado = true;
        Swal.fire("Éxito", `Proveedor encontrado: ${proveedor.value.nombre}`, "success");
      }
    } catch (e) {
      // Client not found in DB, continue to SUNAT
    }

    // If not found in DB, query SUNAT API
    if (!encontrado) {
      const response: any = await axios(
        `${config.public.apiBase}/consulta-documento/ruc?ruc=${rucConsulta.value}`,
        { method: "GET" }
      );

      if (!response.data.error && response.data.resultado) {
        const datos = response.data.resultado;
        proveedor.value.nombre = datos.razon_social || datos.razonSocial || datos.nombre_o_razon_social || "";
        proveedor.value.ruc = rucConsulta.value;

        if (proveedor.value.nombre) {
          Swal.fire("Éxito", `Proveedor encontrado: ${proveedor.value.nombre}`, "success");
        } else {
          Swal.fire("No encontrado", "No se encontraron datos para este RUC.", "warning");
        }
      } else {
        Swal.fire("No encontrado", "No se encontraron datos para este RUC.", "warning");
      }
    }
  } catch (err) {
    console.error(err);
    Swal.fire("Error", "No se pudo consultar el RUC. Intente nuevamente.", "error");
  }

  consultandoRuc.value = false;
}

// Comprobante
const fechaIngreso = ref(new Date().toISOString().split("T")[0]);
const tipoComprobante = ref("");
const numeroComprobante = ref("");
const moneda = ref("USD");
const observaciones = ref("");

const simboloMoneda = computed(() => (moneda.value === "PEN" ? "S/" : "$"));

// Imágenes del documento de compra (se suben recién al guardar)
const imagenesDocumento = ref<{ file: File; url: string }[]>([]);

function agregarImagenes(e: any) {
  for (const file of e.target.files || []) {
    imagenesDocumento.value.push({ file, url: URL.createObjectURL(file) });
  }
  e.target.value = "";
}

function quitarImagen(index: number) {
  URL.revokeObjectURL(imagenesDocumento.value[index].url);
  imagenesDocumento.value.splice(index, 1);
}

async function subirImagenesDocumento() {
  if (!imagenesDocumento.value.length) return [];
  const data = new FormData();
  // Nombre único: el endpoint de subida sobrescribe archivos con el mismo nombre
  imagenesDocumento.value.forEach(({ file }, i) => {
    const ext = file.name.match(/\.[^.]+$/)?.[0] || "";
    data.append("archivos", file, `ingreso-stock-${Date.now()}-${i}${ext}`);
  });
  const res = await axios.post(`${config.public.apiBase}/upload/archivo`, data).catch(() => null);
  return res?.data?.success ? res.data.archivos_subidos.map((a: any) => a.url) : null;
}

// Product search
const optionsProductos = ref<any[]>([]);
const productoSeleccionado = ref<any>(null);

const searchFunction = async (loading: any, term: string) => {
  const response: any = await axios(
    `${config.public.apiBase}/productos/busqueda?pagina=1&panel=true`,
    {
      method: "POST",
      data: { busqueda: term },
    }
  );
  optionsProductos.value = response.data.productos || [];
  loading(false);
};

const onSearch = (search: string, loading: any) => {
  if (search.length > 1) {
    loading(true);
    searchFunction(loading, search);
  }
};

// Items
const items = ref<any[]>([]);

function agregarProducto() {
  if (!productoSeleccionado.value) {
    Swal.fire("Atención", "Selecciona un producto primero.", "warning");
    return;
  }

  const producto = productoSeleccionado.value;

  // Check if already added
  const existe = items.value.find(
    (i: any) => i.producto_id === producto._id
  );
  if (existe) {
    Swal.fire("Atención", "Este producto ya fue agregado. Modifica la cantidad.", "warning");
    return;
  }

  const precioVenta = producto.precio_oferta && producto.precio_oferta > 0
    ? producto.precio_oferta
    : producto.precio_regular || 0;

  items.value.push({
    producto_id: producto._id,
    nombre: producto.nombre,
    sku: producto.sku || "",
    sku_compatibilidad: producto.sku_compatibilidad || "",
    codigo_interno: producto.codigo_interno || "",
    imagenPrincipal: producto.imagenPrincipal || "",
    cantidad: 1,
    precio_compra: 0,
    precio_venta: precioVenta,
    precio_minimo: producto.precioMinimo ?? null,
    ganancia_unitaria: precioVenta,
    ganancia_total: precioVenta,
    subtotal_compra: 0,
    notas: "",
  });

  productoSeleccionado.value = null;
}

function recalcularItem(index: number) {
  const item = items.value[index];
  item.ganancia_unitaria = item.precio_venta - item.precio_compra;
  item.subtotal_compra = item.cantidad * item.precio_compra;
  item.ganancia_total = item.cantidad * item.ganancia_unitaria;
}

function quitarItem(index: number) {
  items.value.splice(index, 1);
}

// Computed totals
const totalCompra = computed(() => {
  return items.value.reduce((sum: number, item: any) => sum + (item.subtotal_compra || 0), 0);
});

const gananciaEstimada = computed(() => {
  return items.value.reduce((sum: number, item: any) => sum + (item.ganancia_total || 0), 0);
});

const totalItems = computed(() => items.value.length);

const totalUnidades = computed(() => {
  return items.value.reduce((sum: number, item: any) => sum + (item.cantidad || 0), 0);
});

// Save
async function guardarIngreso() {
  if (items.value.length === 0) {
    Swal.fire("Atención", "Debe agregar al menos un producto.", "warning");
    return;
  }

  if (!fechaIngreso.value) {
    Swal.fire("Atención", "La fecha de ingreso es obligatoria.", "warning");
    return;
  }

  cargando.value = true;

  try {
    const urlsDocumento = await subirImagenesDocumento();
    if (!urlsDocumento) {
      Swal.fire("Error", "No se pudieron subir las imágenes del documento.", "error");
      cargando.value = false;
      return;
    }

    const response: any = await axios(`${config.public.apiBase}/stock`, {
      method: "POST",
      data: {
        fecha_ingreso: fechaIngreso.value,
        proveedor: proveedor.value,
        tipo_comprobante: tipoComprobante.value,
        numero_comprobante: numeroComprobante.value,
        imagenesDocumento: urlsDocumento,
        items: items.value,
        total_compra: totalCompra.value,
        total_items: totalItems.value,
        total_unidades: totalUnidades.value,
        ganancia_estimada: gananciaEstimada.value,
        moneda: moneda.value,
        observaciones: observaciones.value,
        estado: "COMPLETADO",
      },
    });

    if (response.data.error === false) {
      Swal.fire("Éxito", response.data.message, "success").then(() => {
        router.push("/panel/stock");
      });
    } else {
      Swal.fire("Error", response.data.message, "error");
    }
  } catch (err) {
    console.error(err);
    Swal.fire("Error", "Algo ha salido mal. Intente nuevamente.", "error");
  }

  cargando.value = false;
}
</script>

<style lang="scss" scoped>
.tabla-productos {
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    padding: 0.5rem;
    border-bottom: 1px solid #e0e0e0;
    font-size: 13px;
    vertical-align: middle;
  }

  thead th {
    font-weight: 700;
    text-align: left;
    white-space: nowrap;
  }
}

.item-img {
  width: 50px;
  height: 50px;
  object-fit: contain;
}

.doc-thumb {
  position: relative;

  img {
    width: 100px;
    height: 100px;
    object-fit: cover;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
  }

  button {
    position: absolute;
    top: 4px;
    right: 4px;
  }
}

.select-img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.input-sm {
  width: 100px;
  height: 32px;
  padding: 4px 8px;
  font-size: 13px;
}

.input-w-icon {
  .input-sm {
    padding-left: 28px;
  }
}

.btn-sm {
  padding: 0.3rem 0.5rem;
  font-size: 12px;
}

.text-right {
  text-align: right;
}

.text-center {
  text-align: center;
}

.text-success {
  color: #28a745;
}

.text-danger {
  color: #dc3545;
}

.totals-row {
  td {
    border-bottom: none;
    padding-top: 0.25rem;
    padding-bottom: 0.25rem;
  }
}

.d-block {
  display: block;
}

.py-2 {
  padding-top: 1rem;
  padding-bottom: 1rem;
}

.justify-end {
  justify-content: flex-end;
}
</style>
