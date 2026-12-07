<template>
  <div>
    <div class="panel-box mb-2">
      <h1>Editar Producto</h1>
    </div>
    <div class="panel-box">
      <form @submit.prevent="guardar">
        <div class="input">
          <label for="nombre">Nombre del Producto</label>
          <input v-model="producto.nombre" name="nombre" type="text" />
        </div>
        <div class="input">
          <label for="slug">Slug</label>
          <input v-model="producto.slug" name="slug" type="text" />
        </div>
        <div class="mb-1">
          <label for="titulo" class="d-block mb-1">Descripcion Corta</label>
          <TiptapEditor
            v-if="productLoaded"
            v-model:modelValue="producto.descripcion_corta"
          />
        </div>
        <div class="mb-1">
          <label for="titulo" class="d-block mb-1">Descripcion Larga</label>
          <TiptapEditor
            v-if="productLoaded"
            v-model:modelValue="producto.descripcion_larga"
          />
        </div>
        <div class="mb-1">
          <label for="titulo" class="d-block mb-1">Que Incluye</label>
          <TiptapEditor
            v-if="productLoaded"
            v-model:modelValue="producto.que_incluye"
          />
        </div>
        <div class="mb-1">
          <h3>Documentos del Producto</h3>
        </div>
        <div class="input">
          <label for="slug">Fabricante [Link]</label>
          <input
            v-model="producto.informacion_producto.fabricante"
            name="slug"
            type="text"
          />
        </div>
        <div class="input">
          <label for="slug">Fabricante [Archivo]</label>
          <input
            name="imagen"
            type="file"
            @change="subirArchivo($event, archivoFabricante)"
          />
          <Transition name="fade-in" mode="out-in">
            <div v-if="cargandoArchivo && uploadPercent > 0">
              <span>Subiendo Archivo: {{ uploadPercent }}% Completado</span>
            </div>
          </Transition>
        </div>
        <div class="input">
          <label for="slug">Ficha Tecnica [Link]</label>
          <input
            v-model="producto.informacion_producto.oficial"
            name="slug"
            type="text"
          />
        </div>
        <div class="input">
          <label for="slug">Ficha Tecnica [Archivo]</label>
          <input
            name="imagen"
            type="file"
            @change="subirArchivo($event, archivoOficial)"
          />
          <Transition name="fade-in" mode="out-in">
            <div v-if="cargandoArchivo && uploadPercent > 0">
              <span>Subiendo Archivo: {{ uploadPercent }}% Completado</span>
            </div>
          </Transition>
        </div>

        <div class="input">
          <label for="slug">Video [Link]</label>
          <input
            v-model="producto.informacion_producto.video"
            name="slug"
            type="text"
          />
        </div>
        <div class="input">
          <label for="slug">Video [Archivo]</label>
          <input
            name="imagen"
            type="file"
            @change="subirArchivo($event, archivoVideo)"
          />
          <Transition name="fade-in" mode="out-in">
            <div v-if="cargandoArchivo && uploadPercent > 0">
              <span>Subiendo Archivo: {{ uploadPercent }}% Completado</span>
            </div>
          </Transition>
        </div>

        <Tabs id="detailsTabs" class="mt-3" vertical="true">
          <TabsTab
            title="Precio / Inventario"
            fa-icon="fas fa-dollar-sign"
            :is-active="true"
          >
            <h2 class="mb-1">Precio del Producto</h2>
            <div class="tab-precio-inventario-producto">
              <div class="input">
                <label for="precio_regular">Precio Normal [$]</label>
                <input
                  v-model="producto.precio_regular"
                  name="precio_regular"
                  type="number"
                  step=".01"
                />
              </div>
              <div class="input">
                <label for="precio_oferta">Precio Oferta [$]</label>
                <input
                  v-model="producto.precio_oferta"
                  name="precio_oferta"
                  type="number"
                  step=".01"
                />
              </div>
              <div class="input">
                <label for="precioMinimo">Precio Mínimo [$] (solo uso interno)</label>
                <input
                  v-model="producto.precioMinimo"
                  name="precioMinimo"
                  type="number"
                  step=".01"
                />
              </div>

              <h2 class="mb-1">Inventario</h2>
              <div class="input">
                <label for="sku">SKU</label>
                <input v-model="producto.sku" name="sku" type="text" />
              </div>
              <div class="input">
                <label for="sku">SKU Compatibilidad</label>
                <input
                  v-model="producto.sku_compatibilidad"
                  name="sku"
                  type="text"
                />
              </div>
              <div class="input">
                <label for="codigo_interno">Código Interno</label>
                <input
                  v-model="producto.codigo_interno"
                  name="codigo_interno"
                  type="text"
                />
              </div>
            </div>

            <Toggle
              :label="`¿Gestionar Inventario?`"
              v-model:checked="producto.gestionar_inventario"
            />
            <Toggle
              :label="`¿Producto Visible?`"
              v-model:checked="producto.visible"
            />

            <transition name="fade-in-fast" mode="out-in">
              <div v-if="producto.gestionar_inventario" class="d-flex">
                <div class="col-4">
                  <div class="input">
                    <label for="">Cantidad en Inventario</label>
                    <input
                      type="number"
                      v-model="producto.inventario.cantidad_producto"
                    />
                  </div>
                </div>
                <div class="col-4 px-1">
                  <div class="input">
                    <label for="">¿Permitir las reservas?</label>
                    <select
                      name=""
                      id=""
                      v-model="producto.inventario.permitir_reservas.title"
                    >
                      <option value="No permitir">No permitir</option>
                      <option value="Permitir, pero se avisará al cliente">
                        Permitir, pero se avisará al cliente
                      </option>
                      <option value="Permitir">Permitir</option>
                    </select>
                  </div>
                </div>
                <div class="col-4">
                  <div class="input">
                    <label for="">Umbral de pocos productos</label>
                    <input
                      type="number"
                      v-model="producto.inventario.umbral_pocos_productos"
                    />
                  </div>
                </div>
              </div>

              <div v-else class="input">
                <label for="">Estado de Inventario</label>
                <select
                  name=""
                  id=""
                  v-model="producto.inventario.estado_inventario.title"
                >
                  <option value="Hay Existencia">Hay Existencia</option>
                  <option value="Agotado">Agotado</option>
                  <option value="Se Puede Reservar">Se Puede Reservar</option>
                </select>
              </div>
            </transition>
          </TabsTab>
          <TabsTab title="Imagenes" fa-icon="fas fa-images">
            <div class="tab-imagenes-producto">
              <h2 class="mb-1">Imagenes del Producto</h2>
              <div class="input">
                <label for="imagen">Imagen Principal del Producto</label>
                <input
                  name="imagen"
                  type="file"
                  @change="subirArchivo($event, imagenPrincipal)"
                />
                <transition name="fade-in" mode="out-in">
                  <div v-if="cargandoArchivo && uploadPercent > 0">
                    <span
                      >Subiendo Archivo: {{ uploadPercent }}% Completado</span
                    >
                  </div>
                </transition>
              </div>

              <div v-if="imagenPrincipal.imagenes !== ''" class="d-flex mb-1">
                <div class="col-4 product-image">
                  <img
                    :src="`${imagenPrincipal.imagenes.url}`"
                    :alt="`${producto.nombre}`"
                    class="img-fluid"
                  />
                  <div class="quitar-img">
                    <button
                      @click="
                        () => {
                          imagenPrincipal.imagenes = '';
                        }
                      "
                    >
                      <i class="fa fa-times" aria-hidden="true"></i>
                      <span>Quitar</span>
                    </button>
                  </div>
                </div>
              </div>

              <div class="input">
                <label for="galeria-imagenes"
                  >Galeria de Imagenes del Producto</label
                >
                <input
                  name="galeria-imagenes"
                  type="file"
                  multiple
                  @change="subirArchivo($event, galeriaImagenes, true)"
                />
                <transition name="fade-in" mode="out-in">
                  <div v-if="cargandoArchivo && uploadPercent > 0">
                    <span
                      >Subiendo Archivo: {{ uploadPercent }}% Completado</span
                    >
                  </div>
                </transition>
              </div>

              <div
                v-if="galeriaImagenes.imagenes.length > 0"
                class="d-flex row px-0"
              >
                <div
                  v-for="(imagen, index) in galeriaImagenes.imagenes"
                  :key="index"
                  class="col-3 px-1 product-image"
                >
                  <img
                    :src="`${imagen.url}`"
                    :alt="`${producto.nombre}-${index}`"
                    class="img-fluid"
                  />
                  <div class="quitar-img">
                    <button @click="quitarImagenGaleria(index)">
                      <i class="fa fa-times" aria-hidden="true"></i>
                      <span>Quitar</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </TabsTab>
          <TabsTab title="Categoria(s) / Etiqueta(s)" fa-icon="far fa-list">
            <div class="categorias-etiquetas">
              <h2 class="mb-1">Categorias / Etiquetas del Producto</h2>
              <label for="tab-categorias-producto" class="d-block mb-1"
                >Categorias de Prodcuto</label
              >
              <PanelCategoriasCheckbox
                :options="categorias"
                :seleccionados="producto.categorias"
                @addCategoria="addCategoria"
              />
              <div class="input mt-2">
                <label for="">Etiquetas</label>
                <vue-select
                  :options="etiquetas"
                  label="nombre"
                  taggable
                  multiple
                  push-tags
                  :create-option="createOptionEtiqueta"
                  @option:created="addEtiqueta"
                  v-model="producto.etiquetas"
                >
                  <template v-slot:no-options="{ search, searching }">
                    <template v-if="searching">
                      No se encuentra <em>{{ search }}</em
                      >, Pulsa enter para agregarlo a las etiquetas.
                    </template>
                    <em v-else style="opacity: 0.5"
                      >Escribe para buscar etiquetas.</em
                    >
                  </template>
                </vue-select>
              </div>
            </div>
          </TabsTab>
          <TabsTab title="Envio" fa-icon="fas fa-truck">
            <div class="tab-envio-producto">
              <h2 class="mb-1">Tamaño de Paquete</h2>
              <div class="input">
                <label for="peso-producto">Peso [KG]</label>
                <input
                  type="number"
                  name="peso-producto"
                  id="peso-producto"
                  v-model="producto.envio.peso"
                  step=".01"
                />
              </div>
              <div class="d-flex">
                <div class="col-4">
                  <div class="input">
                    <label for="largo-producto">Largo [CM]</label>
                    <input
                      type="number"
                      name="largo-producto"
                      id="largo-producto"
                      v-model="producto.envio.dimensiones.longitud"
                      step=".01"
                    />
                  </div>
                </div>
                <div class="col-4 px-1">
                  <div class="input">
                    <label for="largo-producto">Ancho [CM]</label>
                    <input
                      type="number"
                      name="largo-producto"
                      id="largo-producto"
                      v-model="producto.envio.dimensiones.anchura"
                      step=".01"
                    />
                  </div>
                </div>
                <div class="col-4">
                  <div class="input">
                    <label for="largo-producto">Altura [CM]</label>
                    <input
                      type="number"
                      name="largo-producto"
                      id="largo-producto"
                      v-model="producto.envio.dimensiones.altura"
                      step=".01"
                    />
                  </div>
                </div>
              </div>
            </div>
          </TabsTab>
          <TabsTab
            title="Productos Relacionados"
            fa-icon="fas fa-external-link"
          >
            <div class="tab-productos-relacionados">
              <h2 class="mb-1">Productos Relacionados</h2>
              <div class="input">
                <label for="">También te puede interesar</label>
                <PanelProductosSelectorProductos
                  v-model="producto.ventas_dirigidas"
                  :excluir-id="String(productId)"
                />
              </div>
              <div class="input">
                <label for="">Productos complementarios</label>
                <PanelProductosSelectorProductos
                  v-model="producto.ventas_cruzadas"
                  :excluir-id="String(productId)"
                />
              </div>
              <div class="input">
                <label for="">Productos compatibles (debajo de la galería)</label>
                <PanelProductosSelectorProductos
                  v-model="producto.productos_compatibles"
                  :excluir-id="String(productId)"
                />
              </div>
            </div>
          </TabsTab>
          <TabsTab title="Atributos" fa-icon="fas fa-sliders-h">
            <div class="tab-atributos-producto">
              <h2 class="mb-1">Atributos del Producto</h2>
              <div class="d-flex">
                <div class="col-6 pr-1">
                  <div class="input">
                    <label for="">Atributos</label>
                    <vue-select
                      :options="atributos"
                      label="nombre"
                      @option:selected="getAtributoItems"
                      v-model="atributoSeleccionado"
                    />
                  </div>
                </div>
                <div class="col-6">
                  <div class="input">
                    <label for="">Valores de Atributos</label>
                    <vue-select
                      :options="itemsAtributo"
                      label="nombre"
                      v-model="itemsAtributoSeleccionados"
                      taggable
                      multiple
                    />
                  </div>
                </div>
                <div class="col-12">
                  <button
                    class="mt-1"
                    @click.prevent="agregarAtributosProducto"
                    type="button"
                  >
                    Agregar Atributos
                  </button>
                </div>
              </div>

              <div class="d-flex">
                <div
                  v-for="(atributo, index) in producto.atributos"
                  :key="index"
                  class="col-12 mt-1"
                >
                  <div class="input">
                    <label for=""
                      ><strong>Atributo:</strong> {{ atributo.nombre }}</label
                    >
                    <vue-select
                      label="nombre"
                      v-model="atributo.items"
                      taggable
                      multiple
                    />
                  </div>
                </div>
              </div>
            </div>
          </TabsTab>
        </Tabs>

        <div class="d-flex justify-end mt-2">
          <button type="submit" class="btn">Editar Producto</button>
        </div>
      </form>

      <transition name="fade-in" mode="out-in">
        <div v-if="error" class="error-message">
          {{ errorMessage }}
        </div>
      </transition>
      <transition name="fade-in" mode="out-in">
        <div v-if="success" class="success-message">
          {{ successMessage }}
        </div>
      </transition>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import Swal from "sweetalert2";
const config = useRuntimeConfig();
const route = useRoute();
const productId = ref(route.params.id);
import { useToast } from "~/composables/useToast";
const toast = useToast();

import type { producto } from "~/types/producto";

const emit = defineEmits(["addCategoria", "option:created"]);

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const emptyValue: producto = {
  nombre: "",
  slug: "",
  sku: "",
  sku_compatibilidad: "",
  precio_regular: 0,
  precio_oferta: 0,
  precioMinimo: null,
  descripcion_larga: "",
  descripcion_corta: "",
  que_incluye: "",
  imagenPrincipal: "",
  galeriaImagenes: [],
  categorias: [],
  etiquetas: [],
  gestionar_inventario: false,
  informacion_producto: {
    fabricante: "",
    oficial: "",
    fabricanteArchivo: null,
    oficialArchivo: null,
    video: "",
    archivoVideo: "",
  },
  inventario: {
    estado_inventario: { title: "Hay Existencia" },
    cantidad_producto: 0,
    permitir_reservas: { title: "No permitir" },
    umbral_pocos_productos: 2,
  },
  envio: {
    peso: 0,
    dimensiones: {
      longitud: 0,
      anchura: 0,
      altura: 0,
    },
  },
  ventas_dirigidas: [],
  ventas_cruzadas: [],
  productos_compatibles: [],
  atributos: [],
  etiqueta_unica: {
    activa: false,
    texto: "",
    color: "default",
  },
  originalHP: false,
  buscadorHP: false,
  codigo_interno: "",
  caracteristicas: "",
  videos_producto: [],
  suministros_producto: null,
  visible: true
};

const producto = ref({...emptyValue});
const error = ref(false);
const errorMessage = ref("");
const success = ref(false);
const successMessage = ref("");
const uploadPercent = ref(0);
const cargandoArchivo = ref(false);
const categorias = ref([]);
const etiquetas = ref([]);
const atributos = ref([]);
const itemsAtributo = ref([]);
const atributoSeleccionado: Ref<any> = ref(null);
const itemsAtributoSeleccionados: Ref<any> = ref(null);
const productLoaded = ref(false);
const imagenPrincipal: any = ref({
  imagenes: "",
});
const galeriaImagenes: any = ref({
  imagenes: [],
});
const archivoOficial = ref({
  imagenes: "",
});
const archivoFabricante = ref({
  imagenes: "",
});
const archivoVideo = ref({
  imagenes: "",
});

const obtenerProducto = async function () {
  const response: any = await axios(
    `${config.public.apiBase}/productos/id/${productId.value}`,
    {
      method: "GET",
    }
  );

  if (response.data.error === undefined) {
    imagenPrincipal.value.imagenes =
      response.data.imagenPrincipal !== undefined
        ? response.data.imagenPrincipal
        : "";
    galeriaImagenes.value.imagenes =
      response.data.galeriaImagenes !== undefined
        ? response.data.galeriaImagenes
        : [];
    response.data.visible = response.data.visible ? response.data.visible : true;
    producto.value = response.data;
    productLoaded.value = true;
  }
};
obtenerProducto();

function addCategoria(seleccionado: any, categoria: any) {
  const categoriaGuardar = {
    ...categoria,
  };
  delete categoriaGuardar.childrens;

  if (seleccionado.target.checked === true) {
    if (producto.value.categorias === undefined) {
      producto.value.categorias = [];
    }
    producto.value.categorias.push(categoriaGuardar);
  } else {
    const index = producto.value.categorias.findIndex(
      (cat: any) => cat._id === categoriaGuardar._id
    );
    if (index !== -1) {
      producto.value.categorias.splice(index, 1);
    }
  }
}

// Obtener Categorias
const getCategorias = async function () {
  const response: any = await axios(
    `${config.public.apiBase}/productos/categorias/anidadas`,
    {
      method: "GET",
    }
  );
  categorias.value = response.data;
};
getCategorias();

// Obtener Etiquetas
const getEtiquetas = async function () {
  const response: any = await axios(
    `${config.public.apiBase}/productos/etiquetas`,
    {
      method: "GET",
    }
  );
  etiquetas.value = response.data.etiquetas;
};
getEtiquetas();

// Obtener Atributos
const getAtributos = async function () {
  const response: any = await axios(
    `${config.public.apiBase}/productos/atributos`,
    {
      method: "GET",
    }
  );
  atributos.value = response.data.atributos;
};
getAtributos();

// Subir Archivo
const subirArchivo = async function (
  e: any,
  itemTarget: any,
  multiple: Boolean = false
) {
  const files = multiple ? Array.from(e.target.files) : e.target.files[0];
  const data = new FormData();

  if (multiple) {
    files.forEach((file: any) => {
      data.append("archivos", file);
    });
  } else {
    data.append("archivos", files);
  }

  cargandoArchivo.value = true;

  const response = await axios({
    method: "POST",
    url: `${config.public.apiBase}/upload/archivo`,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data,
    onUploadProgress: (progressEvent: any) => {
      let percent: any = Math.round(
        (progressEvent.loaded / progressEvent.total) * 100
      );
      uploadPercent.value = parseInt(percent);
    },
  });

  if (response.data.success) {
    if (multiple) {
      response.data.archivos_subidos.forEach((image: any) => {
        itemTarget.imagenes.push(image);
      });
    } else {
      itemTarget.imagenes = response.data.archivos_subidos[0];
    }
  } else {
    error.value = true;
    errorMessage.value = "Error subiendo archivo, intente nuevamente";
  }
  cargandoArchivo.value = false;
};

//Quitar Imagen de Galeria
const quitarImagenGaleria = function (index: number) {
  galeriaImagenes.value.imagenes.splice(index, 1);
};

// Guardat en Base de Datos
const guardar = async function () {
  producto.value.imagenPrincipal = imagenPrincipal.value.imagenes;
  producto.value.galeriaImagenes = galeriaImagenes.value.imagenes;
  producto.value.informacion_producto.fabricanteArchivo =
    archivoFabricante.value.imagenes ||
    producto.value.informacion_producto.fabricanteArchivo;
  producto.value.informacion_producto.oficialArchivo =
    archivoOficial.value.imagenes ||
    producto.value.informacion_producto.oficialArchivo;
  producto.value.informacion_producto.archivoVideo =
    archivoVideo.value.imagenes ||
    producto.value.informacion_producto.archivoVideo;

  const response = await axios({
    method: "PUT",
    url: `${config.public.apiBase}/productos/id/${productId.value}`,
    data: producto.value,
  });
  if (response.data.success) {
    await toast.success(response.data.message, {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  } else {
    await toast.error(response.data.message, {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  }
};

// Creando Etiquetas
const createOptionEtiqueta = function (newEtiqueta: any) {
  return {
    nombre: newEtiqueta,
    slug: "",
    descripcion: "",
    miniatura: null,
  };
};
const addEtiqueta = async function (newOption: any) {
  const crearEtiqueta = await axios({
    method: "POST",
    url: `${config.public.apiBase}/productos/etiquetas`,
    data: newOption,
  });
  newOption._id = crearEtiqueta.data.etiqueta._id;
  newOption.slug = crearEtiqueta.data.etiqueta.slug;
};

// Atributos del Producto
const getAtributoItems = async function (atributoSeleccionado: any) {
  itemsAtributoSeleccionados.value = [];
  const response: any = await axios(
    `${config.public.apiBase}/productos/atributos/${atributoSeleccionado.slug}/items?&atributoID=${atributoSeleccionado._id}`,
    {
      method: "GET",
    }
  );
  itemsAtributo.value = response.data.itemAtributos;
};

//Agregar Atributos de Producto
const agregarAtributosProducto = function () {
  if (atributoSeleccionado.value === null) {
    Swal.fire("Debe Seleccionar un atributo", "", "error");
    return;
  }

  if (itemsAtributoSeleccionados.value.length === 0) {
    Swal.fire("Debe Seleccionar algun valor de atributo", "", "error");
    return;
  }

  let found = false;
  if (producto.value.atributos.length > 0) {
    for (const atributo of producto.value.atributos) {
      if (atributo.slug === atributoSeleccionado.value.slug) {
        found = true;
        itemsAtributoSeleccionados.value.forEach((item: any) => {
          atributo.items.push(item);
        });
        atributo.items = [
          ...new Map(
            atributo.items.map((item: any) => [item._id, item])
          ).values(),
        ]; // Remover Duplicadoss
      }
    }
  }

  if (!found) {
    producto.value.atributos.push({
      ...atributoSeleccionado.value,
      items: itemsAtributoSeleccionados.value,
    });
  }
};
</script>

<style lang="scss" scoped>
.product-image {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  .quitar-img {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    top: 200%;
    left: 0;
    width: 100%;
    height: 100%;
  }

  &::before {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    content: "";
    transition: all 0.4s;
  }

  &:hover {
    .quitar-img {
      top: 0;
    }

    &::before {
      background: rgba($color: #000000, $alpha: 0.4);
    }
  }
}
</style>
