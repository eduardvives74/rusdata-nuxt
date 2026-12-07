<template>
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12 mb-2">
        <h2>Productos</h2>
      </div>

      <div class="col-12 mb-2">
        <vue-select
          label="nombre"
          :filterable="false"
          :options="optionsDisponibles"
          @search="onSearch"
          multiple
          v-model="productosSeleccionados"
        >
          <template #no-options> Escribe para buscar productos... </template>
          <template
            #option="{
              nombre,
              imagenPrincipal,
              precio_descuento,
              precio_regular,
            }"
          >
            <div class="d-flex align-center gap-1">
              <img
                class="select-img"
                :src="imagenPrincipal !== undefined ? imagenPrincipal.url : ''"
              />
              {{ nombre }}
              <strong
                >${{
                  precio_descuento !== undefined && precio_descuento !== 0
                    ? precio_descuento
                    : precio_regular
                }}</strong
              >
            </div>
          </template>
          <template
            #selected-option="{
              nombre,
              imagenPrincipal,
              precio_descuento,
              precio_regular,
            }"
          >
            <div class="selected d-flex align-center gap-1">
              <img
                class="select-img"
                :src="imagenPrincipal !== undefined ? imagenPrincipal.url : ''"
              />
              {{ nombre }}
              <strong
                >${{
                  precio_descuento !== undefined && precio_descuento !== 0
                    ? precio_descuento
                    : precio_regular
                }}</strong
              >
            </div>
          </template>
        </vue-select>
      </div>

      <div class="col-12 d-flex align-top justify-between">
        <button type="button" @click.prevent="agregarProductos()">
          Agregar Productos
        </button>

        <div class="input">
          <label for="">Moneda Cotización</label>
          <vue-select
            :options="monedasOpts"
            v-model="monedaLocal"
            :clearable="false"
          />
        </div>
      </div>

      <div class="col-12">
        <table class="tabla-productos tabla-cards my-2">
          <thead>
            <tr>
              <th></th>
              <th>Nombre</th>
              <th>Cantidad</th>
              <th>Precio</th>
              <th>Total</th>
              <th>Información</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(producto, index) in productosLocal" :key="index">
              <td>
                <img
                  v-if="producto.imagenPrincipal !== undefined"
                  :src="producto.imagenPrincipal.url"
                  :alt="producto.nombre"
                />
              </td>
              <td data-label="Nombre">
                <template v-if="editableNombre">
                  <textarea v-model="producto.nombre" />
                </template>
                <template v-else>
                  {{ producto.nombre }}
                </template>
              </td>
              <td data-label="Cantidad">
                <input type="number" v-model="producto.cantidad" />
              </td>
              <td data-label="Precio">
                <div class="input-w-icon">
                  <span class="icon">{{ simbolo }}</span>
                  <input
                    type="number"
                    v-model="producto.precio_unitario"
                    step="0.01"
                  />
                </div>
              </td>
              <td data-label="Total">
                {{ simbolo
                }}{{
                  (producto.cantidad * producto.precio_unitario).toFixed(2)
                }}
              </td>
              <td
                :data-label="tieneInformacion(producto) ? 'Información' : ''"
              >
                <div v-if="tieneInformacion(producto)" class="info-buttons">
                  <a
                    v-if="
                      producto.informacion_producto?.fabricante &&
                      !esArchivo(producto.informacion_producto.fabricante)
                    "
                    :href="producto.informacion_producto.fabricante"
                    target="_blank"
                    class="btn-info"
                  >
                    Link Fabricante
                  </a>
                  <a
                    v-if="producto.informacion_producto?.fabricanteArchivo?.url"
                    :href="producto.informacion_producto.fabricanteArchivo.url"
                    download
                    class="btn-info"
                  >
                    PDF Fabricante
                  </a>
                  <a
                    v-if="
                      producto.informacion_producto?.oficial &&
                      !esArchivo(producto.informacion_producto.oficial)
                    "
                    :href="producto.informacion_producto.oficial"
                    target="_blank"
                    class="btn-info"
                  >
                    Link Oficial
                  </a>
                  <a
                    v-if="producto.informacion_producto?.oficialArchivo?.url"
                    :href="producto.informacion_producto.oficialArchivo.url"
                    download
                    class="btn-info"
                  >
                    PDF Oficial
                  </a>
                </div>
              </td>
              <td>
                <button type="button" @click.prevent="quitarProducto(index)">
                  Quitar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Totales fuera de la tabla: dentro se perdían en las últimas columnas. -->
      <div class="col-12">
        <div class="totales">
          <div class="linea">
            <span>Sub-total:</span>
            <span>{{ simbolo }}{{ subTotal.toFixed(2) }}</span>
          </div>
          <div class="linea">
            <span>I.G.V:</span>
            <span>{{ simbolo }}{{ IGV.toFixed(2) }}</span>
          </div>
          <div class="linea total">
            <span>Total:</span>
            <span>{{ simbolo }}{{ montoTotal.toFixed(2) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import { useRuntimeConfig } from "#app";
import { monedasOpts } from "~/utils/opciones-facturacion";

const props = defineProps<{
  productos: any[];
  moneda: { label: string; value: "S" | "$" };
  tasaCambio: number;
  editableNombre?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:productos", value: any[]): void;
  (e: "update:moneda", value: { label: string; value: "S" | "$" }): void;
}>();

const config = useRuntimeConfig();

const productosLocal = ref<any[]>(props.productos || []);
const monedaLocal = ref<{ label: string; value: "S" | "$" }>(
  props.moneda || { label: "USD $", value: "$" },
);

watch(
  () => props.productos,
  (val: any) => {
    productosLocal.value = Array.isArray(val) ? val : [];
  },
  { deep: true },
);

watch(
  () => props.moneda,
  (val: any) => {
    if (val) monedaLocal.value = val;
  },
);

watch(productosLocal, (val: any) => emit("update:productos", val), {
  deep: true,
});

watch(monedaLocal, (val: any) => emit("update:moneda", val), { deep: true });

const optionsProductos = ref<any[]>([]);
const productosSeleccionados = ref<any[] | null>([]);

// Oculta del buscador los productos ya agregados a la tabla o ya elegidos en el select
const optionsDisponibles = computed(() => {
  const usados = new Set(
    [...productosLocal.value, ...(productosSeleccionados.value || [])].map(
      (p: any) => String(p._id),
    ),
  );
  return optionsProductos.value.filter((p: any) => !usados.has(String(p._id)));
});

const searchFunction = async (loading: any, term: string) => {
  const response: any = await axios(
    `${config.public.apiBase}/productos/busqueda?pagina=1`,
    {
      method: "POST",
      data: { busqueda: term },
    },
  );
  optionsProductos.value = response.data.productos;
  loading(false);
};

const onSearch = (search: string, loading: any) => {
  if (search.length > 1) {
    loading(true);
    searchFunction(loading, search);
  }
};

const agregarProductos = () => {
  (productosSeleccionados.value || []).forEach((producto: any) => {
    const existe = productosLocal.value.find(
      (p: any) => p._id === producto._id,
    );
    if (!existe) {
      productosLocal.value.push({
        ...producto,
        cantidad: 1,
        precio_unitario:
          producto.precio_descuento !== undefined &&
          producto.precio_descuento !== 0
            ? monedaLocal.value.value === "S"
              ? Number(
                  (producto.precio_descuento * props.tasaCambio).toFixed(2),
                )
              : producto.precio_descuento
            : monedaLocal.value.value === "S"
            ? Number((producto.precio_regular * props.tasaCambio).toFixed(2))
            : producto.precio_regular,
      });
    }
  });
  productosSeleccionados.value = null;
};

const quitarProducto = (index: number) => {
  productosLocal.value.splice(index, 1);
};

const tieneInformacion = (producto: any) => {
  const info = producto.informacion_producto;
  if (!info) return false;

  return (
    (info.fabricante && info.fabricante.trim() !== "") ||
    (info.oficial && info.oficial.trim() !== "") ||
    info.fabricanteArchivo?.url ||
    info.oficialArchivo?.url
  );
};

const esArchivo = (url: string) => {
  if (!url) return false;
  return (
    url.startsWith("/archivos") || url.includes(".pdf") || url.includes(".doc")
  );
};

const montoTotal = computed(() => {
  return productosLocal.value.length > 0
    ? productosLocal.value.reduce(
        (total: number, producto: any) =>
          total + Number(producto.precio_unitario) * Number(producto.cantidad),
        0,
      )
    : 0;
});

const subTotal = computed(() => montoTotal.value / 1.18);
const IGV = computed(() => montoTotal.value - subTotal.value);

const simbolo = computed(() => (monedaLocal.value.value === "S" ? "S/" : "$"));
</script>

<style lang="scss" scoped>
.select-img {
  width: 28px;
  height: 28px;
  object-fit: cover;
  border-radius: 4px;
}
.tabla-productos {
  img {
    width: 100px;
    height: 100px;
    object-fit: cover;
  }
}
.totales {
  width: 320px;
  max-width: 100%;
  margin-left: auto;
  .linea {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.4rem 0.75rem;
    border-bottom: 1px solid rgba($color: #000000, $alpha: 0.1);
  }
  .total {
    border-bottom: 0;
    font-size: 1.1rem;
    font-weight: 900;
    color: $primary;
  }
}

/* Esta tabla tiene inputs en casi cada celda, así que en tablet/móvil el scroll
   horizontal global no sirve: cada fila pasa a ser una tarjeta con la cabecera
   como etiqueta de cada campo. */
@media screen and (max-width: 991px) {
  .tabla-productos {
    border: 0;

    thead {
      display: none;
    }

    tbody,
    tr,
    td {
      display: block;
      width: 100%;
    }

    tr {
      margin-bottom: 1rem;
      padding: 0.5rem 0.75rem;
      border: 2px solid rgba($color: $primary, $alpha: 0.8);
      border-radius: 8px;
    }

    td {
      display: grid;
      grid-template-columns: 40% 1fr;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 0;
      border: 0;
      border-bottom: 1px solid rgba($color: #000000, $alpha: 0.08);
      white-space: normal;
      text-align: left;

      &::before {
        content: attr(data-label);
        font-weight: 700;
      }

      // Celdas sin etiqueta (imagen y botón Quitar) ocupan la fila completa.
      &:not([data-label]) {
        display: block;
        text-align: center;
        button {
          margin: 0 auto;
        }
      }

      // Celda de información cuando el producto no tiene enlaces ni PDFs.
      &[data-label=""] {
        display: none;
      }

      &:last-child {
        border-bottom: 0;
      }
    }

    img {
      width: 80px;
      height: 80px;
    }

    textarea {
      min-height: 90px;
    }
  }
}

.info-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;

  .btn-info {
    padding: 4px 8px;
    font-size: 12px;
    background: #007bff;
    color: white;
    text-decoration: none;
    border-radius: 4px;
    text-align: center;

    &:hover {
      background: #0056b3;
    }
  }
}
</style>
