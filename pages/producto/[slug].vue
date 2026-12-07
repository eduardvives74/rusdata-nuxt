<template>
  <main v-if="producto !== null" class="rus-detail">
    <div class="container">
      <div class="d-flex pt-2 mb-2">
        <div class="col-lg-5 col-12">
          <GaleriaImagenes
            :imagenes="[producto.imagenPrincipal, ...(producto.galeriaImagenes ?? [])]"
          />
          <div
            v-if="producto.productos_compatibles?.length"
            class="productos-relacionados mt-3"
          >
            <h2 class="mb-2">PRODUCTOS RELACIONADOS</h2>
            <div class="row">
              <div
                v-for="item in producto.productos_compatibles"
                :key="item._id"
                class="col-6 col-lg-4"
              >
                <WebTarjetaProducto :producto="item" />
              </div>
            </div>
          </div>
        </div>
        <div class="col-lg-7 col-12 pl-3 pl-0-sm gap-2">
          <div class="scroll-box">
            <!-- BREADCRUMBS -->
            <div class="row">
              <Breadcrumb :product="producto" />
            </div>
            <!-- TITULO-->
            <div class="row mb-2 bb-2">
              <div class="col-12">
                <h1 class="titulo-producto">{{ producto.nombre }}</h1>
                <a v-if="valoraciones.total > 0" href="#tabsProducto" class="resumen-valoraciones">
                  <Rating :rating="valoraciones.promedio" />
                  <span>{{ valoraciones.promedio }} ({{ valoraciones.total }} valoracion{{ valoraciones.total === 1 ? "" : "es" }})</span>
                </a>
              </div>
            </div>

            <!-- CODIGO / SKU / MARCAS -->
            <div class="row mb-2 p-1 align-center justify-center bg-soft-gray">
              <div class="col-12 col-md-2 color-primary">
                <strong>Código:</strong>
                <span>{{ producto.codigo_interno }}</span>
              </div>
              <div class="col-12 col-md-3 color-primary">
                <strong>SKU:</strong>
                <span>{{ producto.sku }}</span>
              </div>
              <div class="col-12 col-md-2">
                <div v-if="marca !== null && marca.length > 0" class="marcas">
                  <NuxtLink
                    v-for="item in marca"
                    :key="item._id"
                    :to="
                      item.slug !== undefined
                        ? `/tienda/?marca=${item.slug}`
                        : '#'
                    "
                    class="marca"
                  >
                    <NuxtImg
                      v-if="
                        item.miniatura !== undefined &&
                        item.miniatura.url !== undefined
                      "
                      :src="item.miniatura.url"
                      provider="localProvider"
                      class="img-fluid"
                    />
                    <span v-else>{{
                      item.nombre !== undefined ? item.nombre : ""
                    }}</span>
                  </NuxtLink>
                </div>
              </div>
            </div>
            <!-- ARCHIVOS -->
            <div
              v-if="producto.informacion_producto && (producto.informacion_producto.fabricante || producto.informacion_producto.fabricanteArchivo || producto.informacion_producto.oficial || producto.informacion_producto.oficialArchivo || producto.informacion_producto.video || producto.informacion_producto.archivoVideo)"
              class="row mb-2 align-center"
            >
              <div
                v-if="
                  producto.informacion_producto?.fabricante !== undefined &&
                  producto.informacion_producto?.fabricante !== ''
                "
                class="col-6 col-md-3"
              >
                <a
                  :href="producto.informacion_producto?.fabricante"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-primary px-0"
                >
                  Fabricante
                </a>
              </div>
              <div
                v-if="
                  producto.informacion_producto?.fabricanteArchivo !==
                    undefined &&
                  producto.informacion_producto?.fabricanteArchivo !== null &&
                  producto.informacion_producto?.fabricanteArchivo !== ''
                "
                class="col-6 col-md-3"
              >
                <a
                  :href="producto.informacion_producto?.fabricanteArchivo.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-primary px-0"
                >
                  PDF Fabricante
                </a>
              </div>
              <div
                v-if="
                  producto.informacion_producto?.oficial !== undefined &&
                  producto.informacion_producto?.oficial !== ''
                "
                class="col-6 col-md-3"
              >
                <a
                  :href="producto.informacion_producto?.oficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-primary px-0"
                >
                  Ficha Tecnica
                </a>
              </div>
              <div
                v-if="
                  producto.informacion_producto?.oficialArchivo !== undefined &&
                  producto.informacion_producto?.oficialArchivo !== null &&
                  producto.informacion_producto?.oficialArchivo !== ''
                "
                class="col-6 col-md-3"
              >
                <a
                  :href="producto.informacion_producto?.oficialArchivo.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-primary px-0"
                >
                  PDF Ficha Tecnica
                </a>
              </div>
              <div
                v-if="
                  producto.informacion_producto?.video !== undefined &&
                  producto.informacion_producto?.video !== null &&
                  producto.informacion_producto?.video !== ''
                "
                class="col-6 col-md-3"
              >
                <a
                  :href="producto.informacion_producto?.video || '#'"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-primary px-0"
                >
                  Video Producto
                </a>
              </div>
              <div
                v-if="
                  producto.informacion_producto?.archivoVideo !== undefined &&
                  producto.informacion_producto?.archivoVideo !== null &&
                  producto.informacion_producto?.archivoVideo !== ''
                "
                class="col-6 col-md-3"
              >
                <a
                  :href="producto.informacion_producto?.archivoVideo.url || '#'"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-primary px-0"
                >
                  Video Producto
                </a>
              </div>
            </div>

            <!-- DESCRIPCION CORTA / PRECIOS -->
            <div class="row mb-2">
              <div class="col-12">
                <!-- DESCRIPCION CORTA-->
                <div
                  class="descripcion-corta contenido-producto px-1 mb-2"
                  v-html="producto.descripcion_corta"
                />
              </div>
              <div class="col-12">
                <!-- OPCIONES DE DESPACHO -->
                <WebOpcionesDespacho />
              </div>
              <div class="col-12">
                <div class="box-precios mt-2">
                  <!-- PRECIOS -->
                  <div v-if="!modoCatalogo" class="row flex-column mb-2">
                    <h2 class="text-center mb-1">Precios Incluyen IGV</h2>
                    <div class="col-12 d-flex justify-between precios-dobles">
                      <div class="precio-producto">
                        <span
                          :class="
                            producto.precio_oferta !== undefined &&
                            producto.precio_oferta > 0
                              ? 'oferta'
                              : ''
                          "
                        >
                          <strong
                            v-if="
                              producto.precio_oferta !== undefined &&
                              producto.precio_oferta > 0
                            "
                            >Antes:</strong
                          >
                          <span class="precio">
                            {{ $USD(producto.precio_regular) }}
                          </span>
                        </span>
                        <span
                          v-if="
                            producto.precio_oferta !== undefined &&
                            producto.precio_oferta > 0
                          "
                          class="precio"
                        >
                          {{ $USD(producto.precio_oferta) }}
                        </span>
                      </div>
                      <div class="precio-producto">
                        <span
                          :class="
                            producto.precio_oferta !== undefined &&
                            producto.precio_oferta > 0
                              ? 'oferta'
                              : ''
                          "
                        >
                          <strong
                            v-if="
                              producto.precio_oferta !== undefined &&
                              producto.precio_oferta > 0
                            "
                            >Antes:</strong
                          >
                          <span class="precio">
                            {{ $PEN(producto.precio_regular) }}
                          </span>
                        </span>
                        <span
                          v-if="
                            producto.precio_oferta !== undefined &&
                            producto.precio_oferta > 0
                          "
                          class="precio"
                        >
                          {{ $PEN(producto.precio_oferta) }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- MODOS DE PAGO -->
                  <div class="row mb-2">
                    <div class="col-12">
                      <NuxtImg
                        src="/img/modos-pago.png"
                        class="img-fluid"
                        provider="localProvider"
                        format="webp"
                        :placeholder="[50, 25, 75, 5]"
                        fit="cover"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <!-- CANTIDAD / AGREGAR PRODUCTO-->
                  <div class="row d-flex justify-center gap-1">
                    <div
                      v-if="modoCatalogo"
                      class="btn"
                      :class="
                        producto.inventario.estado_inventario.title ===
                          'Hay Existencia' ||
                        (producto.gestionar_inventario &&
                          producto.inventario.cantidad_producto > 0)
                          ? 'btn-whatsapp'
                          : 'btn-danger'
                      "
                    >
                      {{
                        producto.inventario.estado_inventario.title ===
                          "Hay Existencia" ||
                        (producto.gestionar_inventario &&
                          producto.inventario.cantidad_producto > 0)
                          ? "Producto Disponible"
                          : "Sin Stock"
                      }}
                    </div>
                    <a
                      v-if="salesWhatsApp"
                      class="btn btn-whatsapp"
                      :href="'https://wa.me/' + salesWhatsApp + '?text=' + encodeURIComponent('Quisiera consultar por ' + producto.nombre)"
                      target="_blank"
                      rel="noopener"
                    >
                      <i class="fab fa-whatsapp" aria-hidden="true"></i>
                      <span>Consultar por WhatsApp</span>
                    </a>
                    <NuxtLink
                      v-else
                      :to="{ path: '/ventas-corporativas', query: { producto: producto.nombre } }"
                      class="btn btn-alt"
                    >Consultar a ventas</NuxtLink>
                    <div v-if="!modoCatalogo" class="cantidad-producto">
                      <button
                        @click="
                          () => {
                            cantidad--;
                          }
                        "
                        :disabled="cantidad === 1"
                      >
                        <i class="fas fa-minus" aria-hidden="true"></i>
                      </button>
                      <input
                        type="number"
                        v-model="cantidad"
                        :disabled="
                          producto.gestionar_inventario &&
                          producto.inventario.cantidad_producto === 0
                        "
                      />
                      <button
                        @click="
                          () => {
                            cantidad++;
                          }
                        "
                        :disabled="
                          producto.gestionar_inventario &&
                          producto.inventario.cantidad_producto === cantidad
                        "
                      >
                        <i class="fas fa-plus" aria-hidden="true"></i>
                      </button>
                    </div>
                    <button
                      v-if="!modoCatalogo"
                      class="btn"
                      @click.prevent="aggregarProducto()"
                    >
                      <i class="fas fa-shopping-cart"></i>
                      <span>Agregar</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- PREGUNTAS FRECUENTES -->
            <div class="row">
              <div class="col-12 d-flex align-center justify-center gap-2">
                <h4>¿Cómo comprar?</h4>
                <h4>¿Cómo puedo pagarlo?</h4>
                <h4>¿Cómo lo envía?</h4>
                <h4>¿Qué garantia tiene?</h4>
                <h4>¿Guía para comprar laptops?</h4>
              </div>
            </div>
          </div>

          <div class="d-none">
            <!-- COMPARAR / LISTA DE SEOS -->
            <div class="row">
              <div class="col-12 d-flex gap-1">
                <button
                  class="comparar-producto"
                  @click.prevent="
                    agregadoComparar ? irAComparar() : agregarComparar()
                  "
                >
                  <i
                    v-if="agregadoComparar === false"
                    class="fas fa-random"
                  ></i>
                  <i v-else class="fas fa-check" aria-hidden="true"></i>
                  <span>Comparar</span>
                </button>
                <button
                  class="lista-deseos"
                  @click.prevent="agregadoDeseo ? irADeseos() : agregarDeseo()"
                >
                  <i v-if="agregadoDeseo === false" class="far fa-heart"></i>
                  <i v-else class="fas fa-heart"></i>
                  <span>Añadir a Lista de Deseos</span>
                </button>
              </div>
            </div>

            <hr class="my-1" />

            <!-- CATEGORIAS -->
            <div class="row mb-1">
              <div class="col-12">
                <div class="categorias-productos">
                  <strong>Categorías: </strong>
                  <NuxtLink
                    v-for="(categoria, index) in categorias"
                    :key="index"
                    :to="categoria.url"
                  >
                    {{ categoria.nombre }}
                    <span v-if="index + 1 !== categorias.length">, </span>
                  </NuxtLink>
                </div>
              </div>
            </div>

            <!-- COMPARTIR -->
            <div class="row mb-1">
              <div class="col-12">
                <div class="compartir-productos d-flex gap-1">
                  <strong>Compartir: </strong>
                  <a
                    :href="`https://www.facebook.com/sharer/sharer.php?u=${pageURL}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i class="fab fa-facebook" aria-hidden="true"></i>
                  </a>
                  <a
                    :href="`https://twitter.com/share?url=${pageURL}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i class="fab fa-twitter" aria-hidden="true"></i>
                  </a>
                  <a
                    :href="`https://pinterest.com/pin/create/button/?url=${pageURL}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i class="fab fa-pinterest" aria-hidden="true"></i>
                  </a>
                  <a
                    :href="`https://www.linkedin.com/shareArticle?mini=true&url=${pageURL}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i class="fab fa-linkedin" aria-hidden="true"></i>
                  </a>
                  <a
                    :href="`https://telegram.me/share/url?url=${pageURL}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i class="fab fa-telegram" aria-hidden="true"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <hr />

    <div class="container">
      <div class="d-flex mb-4">
        <div class="col-12">
          <Tabs id="tabsProducto" tabs-position="center">
            <TabsTab title="DESCRIPCIÓN" :is-active="true">
              <div class="contenido-producto" v-html="producto.descripcion_larga"></div>
            </TabsTab>
            <TabsTab v-if="tieneQueIncluye" title="QUÉ INCLUYE">
              <div class="contenido-producto" v-html="producto.que_incluye"></div>
            </TabsTab>
            <TabsTab title="VALORACIONES">
              <WebValoraciones :producto-id="producto._id" :resumen="valoraciones" />
            </TabsTab>
          </Tabs>
          <!-- ETIQUETAS -->
          <div
            v-if="producto.etiquetas?.length"
            class="etiquetas-tooltip d-flex gap-1 mt-2"
          >
            <NuxtLink
              v-for="etiqueta in producto.etiquetas"
              :key="etiqueta.slug"
              :to="`/etiqueta-producto/${etiqueta.slug}`"
            >
              {{ etiqueta.nombre }}
            </NuxtLink>
          </div>
        </div>
      </div>

      <div
        v-for="seccion in relacionados"
        :key="seccion.titulo"
        class="productos-relacionados mt-3"
      >
        <h2 class="mb-2">{{ seccion.titulo }}</h2>
        <div class="row">
          <div
            v-for="item in seccion.productos"
            :key="item._id"
            class="col-6 col-lg-3"
          >
            <WebTarjetaProducto :producto="item" />
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script lang="ts" setup>
import Breadcrumb from "~/components/Breadcrumb.vue";
import { productosStore } from "~/store/productos";
import { useSchemaOrg, defineProduct, defineBreadcrumb } from '#imports'
import { callWithNuxt } from '#app'

const prodStore = productosStore();
const { setCarritoProductos, setListaDeseos, setCarritoComparar } = prodStore;
const nuxtApp = useNuxtApp();
const { $event }: any = nuxtApp;
const route = useRoute();
const router = useRouter();
const slug = route.params.slug;
const modoCatalogo = useState("modoCatalogo");
const endpoint = '/api/productos/' + encodeURIComponent(String(slug));
const { data: productData, error: productError } = await useAsyncData(
  'rusdata-producto:' + String(slug),
  () => $fetch<any>(endpoint),
);
if (productError.value) throw productError.value;
if (productData.value?.error || !productData.value) {
  throw createError({ statusCode: 404, statusMessage: 'Producto no encontrado' });
}
const producto = productData;
const cantidad: any = ref(1);
const agregadoDeseo = ref(false);
const agregadoComparar = ref(false);
const categorias: any = ref([]);
const valoraciones: any = ref({ valoraciones: [], total: 0, promedio: 0, distribucion: {} });
const { siteUrl, salesWhatsApp } = useRuntimeConfig().public;

// Tiptap deja "<p></p>" cuando está vacío: se compara sin etiquetas ni espacios
const tieneQueIncluye = computed(() =>
  (producto.value?.que_incluye ?? "").replace(/<[^>]*>|&nbsp;|\s/g, "") !== ""
);

const relacionados = computed(() =>
  [
    { titulo: "También te puede interesar", productos: producto.value?.ventas_dirigidas },
    { titulo: "Productos complementarios", productos: producto.value?.ventas_cruzadas },
  ].filter((s) => s.productos?.length)
);

const getPadre: any = async (categoria: any) => {
  const listaCategorias = [];

  if (
    categoria.categoriaPadre === undefined ||
    categoria.categoriaPadre === null
  ) {
    return [];
  } else {
    listaCategorias.push(categoria.categoriaPadre.slug);
    const categoriaPadre = await getPadre(categoria.categoriaPadre);

    categoriaPadre !== null && categoriaPadre.length > 0
      ? listaCategorias.push(categoriaPadre)
      : false;
  }
  return listaCategorias.reverse();
};

const productoQuery = async () => {
  const data = producto.value;

  if (producto.value !== null) {
    valoraciones.value = await $fetch(`/api/valoraciones/producto/${data._id}`).catch(() => valoraciones.value);

    for (const categoria of producto.value.categorias) {
      const padres = await getPadre(categoria);
      let slug = "";
      padres.forEach((cat: any) => {
        slug += `/${cat}`;
      });

      categorias.value.push({
        nombre: categoria.nombre,
        url: `/categoria-producto${slug}/${categoria.slug}`,
      });
    }
  }
};

const setupSEO = async () => {
  const prod = producto.value;

  const title = `${prod.nombre} - ${prod.codigo_interno} | Rusdata`;

  const description = prod.descripcion_corta
    ? `${prod.descripcion_corta.replace(/<[^>]*>/g, '').substring(0, 155)}...`
    : `Compra ${prod.nombre} en Rusdata. Código: ${prod.codigo_interno}. Envíos a todo Perú. Garantía y soporte técnico.`;

  const precioActual = prod.precio_oferta && prod.precio_oferta > 0
    ? prod.precio_oferta
    : prod.precio_regular;

  const imageUrl = prod.imagenPrincipal?.url
    ? (prod.imagenPrincipal.url.startsWith('http')
        ? prod.imagenPrincipal.url
        : `${siteUrl}${prod.imagenPrincipal.url}`)
    : siteUrl + '/logo-rusdata.png';

  const currentUrl = `${siteUrl}/producto/${slug}`;

  callWithNuxt(nuxtApp, () => {
    useSeoMeta({
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: imageUrl,
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogUrl: currentUrl,
      ogType: 'product',
      ogSiteName: 'Rusdata',
      twitterCard: 'summary_large_image',
      twitterTitle: title,
      twitterDescription: description,
      twitterImage: imageUrl,
      'og:image:alt': prod.nombre,
      'og:locale': 'es_ES',
    });

    useHead({
      title,
      meta: [
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:image', content: imageUrl },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:url', content: currentUrl },
        { property: 'og:type', content: 'product' },
        { property: 'og:site_name', content: 'Rusdata' },
        { property: 'og:locale', content: 'es_ES' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: imageUrl },
      ]
    });

    useSchemaOrg([
      defineProduct({
        name: prod.nombre,
        description: prod.descripcion_corta?.replace(/<[^>]*>/g, '') || prod.nombre,
        image: imageUrl,
        sku: prod.sku,
        mpn: prod.codigo_interno,
        brand: {
          '@type': 'Brand',
          name: getMarcaName()
        },
        offers: {
          '@type': 'Offer',
          price: precioActual,
          priceCurrency: 'USD',
          availability: getAvailability(),
          seller: {
            '@type': 'Organization',
            name: 'Rusdata'
          }
        },
        category: prod.categorias?.[0]?.nombre || 'Tecnología',
        // Google solo acepta aggregateRating/review con al menos una reseña
        ...(valoraciones.value.total > 0 && {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: valoraciones.value.promedio,
            reviewCount: valoraciones.value.total,
            bestRating: 5,
            worstRating: 1
          },
          review: valoraciones.value.valoraciones.slice(0, 10).map((v: any) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: v.nombre },
            datePublished: v.createdAt?.slice(0, 10),
            name: v.titulo || undefined,
            reviewBody: v.comentario,
            reviewRating: { '@type': 'Rating', ratingValue: v.calificacion, bestRating: 5, worstRating: 1 }
          }))
        })
      }),
      defineBreadcrumb({
        itemListElement: generateBreadcrumbItems()
      })
    ]);
  });
};

const getMarcaName = () => {
  const atributoMarca = producto.value?.atributos?.find((attr: any) => attr.slug === 'marca');
  return atributoMarca?.items?.[0]?.nombre || 'Rusdata';
};

const getAvailability = () => {
  const prod = producto.value;
  if (prod.inventario?.estado_inventario?.title === 'Hay Existencia' ||
      (prod.gestionar_inventario && prod.inventario?.cantidad_producto > 0)) {
    return 'https://schema.org/InStock';
  }
  return 'https://schema.org/OutOfStock';
};

const generateBreadcrumbItems = () => {
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Inicio',
      item: siteUrl
    }
  ];

  categorias.value.forEach((cat: any, index: number) => {
    items.push({
      '@type': 'ListItem',
      position: index + 2,
      name: cat.nombre,
      item: `${siteUrl}${cat.url}`
    });
  });

  items.push({
    '@type': 'ListItem',
    position: items.length + 1,
    name: producto.value.nombre,
    item: `${siteUrl}/producto/${slug}`
  });

  return items;
};

const marca = computed(() => {
  const atributoMarca =
    producto.value === null || producto.value.atributos.length <= 0
      ? null
      : producto.value.atributos.filter((atributo: any) => {
          return atributo.slug === "marca";
        })[0];
  return atributoMarca !== null && atributoMarca.items !== undefined
    ? atributoMarca.items
    : [];
});

const aggregarProducto = () => {
  setCarritoProductos(producto?.value, cantidad.value);
  $event("mostrarCarrito");
};

const agregarDeseo = () => {
  setListaDeseos(producto?.value);
  agregadoDeseo.value = true;
};
const irADeseos = () => {
  router.push(`/lista-deseos/`);
};

const agregarComparar = () => {
  setCarritoComparar(producto?.value);
  agregadoComparar.value = true;
};
const irAComparar = () => {
  router.push(`/comparar/`);
};
await productoQuery();
await setupSEO();
</script>

<style lang="scss" scoped>
.titulo-producto {
  margin-bottom: 0.75rem;
}
.resumen-valoraciones {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: inherit;
  text-decoration: none;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}
// Estilo del HTML de descripción corta/larga (viene del editor, por eso :deep)
.contenido-producto :deep() {
  color: #333;
  line-height: 1.6;

  h1, h2, h3, h4 {
    font-weight: 800;
    color: #111;
    line-height: 1.2;
  }
  h1 { font-size: 1.9rem; margin: 0 0 0.5rem; }
  h2, h3 {
    font-size: 1.5rem;
    margin: 2rem 0 1rem;
    padding-bottom: 0.6rem;
    position: relative;

    &::after {
      content: "";
      position: absolute;
      left: 0;
      bottom: 0;
      width: 140px;
      height: 4px;
      border-radius: 2px;
      background-color: $primary;
    }
  }
  h4 { font-size: 1.2rem; margin: 1.5rem 0 0.75rem; }
  > :first-child { margin-top: 0; }

  p { margin: 0 0 1rem; }

  table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    border: 1px solid #d0d4d9;
    border-radius: 8px;
    overflow: hidden;
    margin: 0 0 1.5rem;

    // _reset.scss pone borde naranja a tr/td en todos los lados
    tr, th, td { border: 0; }

    th, td {
      padding: 0.6rem 1.5rem;
      border-bottom: 1px solid #d0d4d9;
      text-align: left;
      vertical-align: middle;
    }
    tr:last-child > * { border-bottom: 0; }
    th, td:first-child {
      width: 35%;
      font-weight: 700;
      color: #111;
      border-right: 1px solid #d0d4d9;
    }
    tr:nth-child(even) { background-color: #f1f3f5; }
  }

  ul, ol { padding-left: 1.25rem; margin: 0 0 1rem; }
}

// Solo la corta: títulos más pequeños, va en columna estrecha
.descripcion-corta :deep() {
  h1, h2, h3 { font-size: 1.15rem; margin: 1rem 0 0.75rem; }
  h2::after, h3::after { width: 80px; height: 3px; }
  table th, table td { padding: 0.4rem 0.75rem; }
}

:deep() {
  .marcas {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    text-align: center;

    .marca {
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: white;
      color: inherit;
      font-size: 22px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 0 10px rgba($color: #000000, $alpha: 0.1);
      transition: all 0.4s;

      span {
        display: flex;
        width: 100%;
        height: 40px;
        justify-content: center;
        align-items: center;
        background-color: rgba($color: #000000, $alpha: 0.05);
      }

      &:hover {
        box-shadow: 0 0 20px rgba($color: $primary, $alpha: 0.2);
      }
    }
  }

  .etiquetas-tooltip {
    flex-wrap: wrap;

    a {
      padding: 4px 10px;
      border-radius: 4px;
      background-color: $primary;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: opacity 0.2s;

      &:hover {
        opacity: 0.85;
      }
    }
  }

  .categorias-productos,
  .compartir-productos {
    a {
      text-decoration: none;
      color: inherit;

      &:hover {
        color: $primary;
      }
    }
  }
}

.precio-producto {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  gap: 0.5rem;

  span,
  .precio {
    font-size: 32px;
    font-weight: 700;
    color: $primary;
  }

  .oferta {
    color: #999999;
    font-size: 20px;
    .precio {
      position: relative;
      color: #999999;
      font-size: 20px;
      &::after {
        content: "";
        position: absolute;
        left: -2px;
        top: calc(50% - 1.5px);
        width: calc(100% + 4px);
        height: 3px;
        background-color: #999;
      }
    }
  }
}

.cantidad-producto {
  display: flex;

  button {
    padding: 0 5px;
    min-width: 25px;
    min-height: unset;
    height: 42px;
    border: 2px solid rgba(0, 0, 0, 0.1);
    background: white;
    box-shadow: none;
    color: black;
    font-size: 16px;

    &:first-child {
      border-radius: 6px 0 0 6px;
    }

    &:last-child {
      border-radius: 0 6px 6px 0;
    }

    &:hover,
    &:focus {
      background-color: $primary;
      color: white;
    }
  }

  input {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 5px;
    width: 42px;
    height: 42px;
    text-align: center;
    appearance: textfield;
    -moz-appearance: textfield;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
      appearance: none;
      -webkit-appearance: none;
      margin: 0;
    }
  }
}

.comparar-producto,
.lista-deseos {
  padding: 10px 0;
  color: black;
  background-color: white;
  border-bottom: 0;

  &:hover,
  &:focus {
    box-shadow: none;
    color: $primary;
  }
}

.box-precios {
  padding: 2rem 0;
  border: 1px solid $primary;
  border-radius: 6px;
}

@media screen and (max-width: 767px) {
  // USD y PEN lado a lado con justify-between se pisaban en 360px.
  .precios-dobles {
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }

  .box-precios {
    padding: 1rem 0.5rem;
  }

  // El bloque de info es sticky (.scroll-box); en móvil ocupa toda la columna
  // y el sticky no aporta nada, solo pelea con el scroll.
  .scroll-box {
    position: static;
  }
}
</style>
