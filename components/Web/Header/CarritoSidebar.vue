<template>
  <button class="btn btn-alt show-carrito" aria-label="Abrir carrito" @click="mostrarCarrito()">
    <i class="fas fa-shopping-cart"></i>
  </button>
  <transition
    name="fade-in-fast"
    mode="in-out"
    :onAfterEnter="
      (el) => {
        slideCarrito = true;
      }
    "
    :onBeforeLeave="
      (el) => {
        slideCarrito = false;
      }
    "
  >
    <div v-if="showCarrito" class="carrito-sidebar">
      <div class="empty-space" @click="cerrarCarrito()"></div>
      <transition name="slide-right" mode="in-out">
        <div class="carrito" v-if="slideCarrito">
          <div class="header">
            <h2>Carrito de Compras</h2>
            <button class="btn-transparent" @click="cerrarCarrito()">
              <i class="fas fa-times"></i>
              <span>Cerrar</span>
            </button>
          </div>
          <div class="lista-productos">
            <div
              v-if="productos === undefined || productos.length === 0"
              class="no-items"
            >
              <i class="far fa-cart-plus"></i>
              <p class="bold">No hay productos en el carrito.</p>
              <NuxtLink to="/tienda" class="btn">Ir a la Tienda</NuxtLink>
            </div>

            <div v-else class="productos">
              <div
                v-for="producto in productos"
                :key="producto._id"
                class="producto"
              >
                <NuxtImg
                  v-if="
                    producto.imagenPrincipal !== undefined &&
                    producto.imagenPrincipal.url !== undefined
                  "
                  :src="producto.imagenPrincipal.url"
                  provider="localProvider"
                  format="webp"
                  :placeholder="[50, 25, 75, 5]"
                  width="100"
                  height="100"
                  fit="cover"
                  loading="lazy"
                />
                <div class="descripcion-producto">
                  <h6 class="titulo">{{ producto.nombre }}</h6>
                  <div class="precio">
                    {{ producto.cantidad }} x
                    <span>{{
                      producto.precio_oferta !== undefined &&
                      producto.precio_oferta !== 0
                        ? $USD(producto.precio_oferta)
                        : $USD(producto.precio_regular)
                    }}</span>
                  </div>
                </div>
                <button
                  class="btn btn-transparent quitar-producto"
                  @click="quitarProducto(producto)"
                >
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>
          <div
            v-if="productos !== undefined && productos.length > 0"
            class="footer"
          >
            <div class="sub-total">
              Subtotal: <span>{{ $USD(subTotal) }}</span>
            </div>
            <NuxtLink to="/carrito" class="btn-alt" @click="cerrarCarrito()"> Ver Carrito </NuxtLink>
            <NuxtLink to="/finalizar-compra" class="btn" @click="cerrarCarrito()">
              Finalizar Compra
            </NuxtLink>
          </div>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script lang="ts" setup>
import { productosStore } from "~/store/productos";
const { getCarritoProductos, quitarCarritoProducto } = productosStore();
const { $listen } = useNuxtApp();

const showCarrito = ref(false);
const slideCarrito = ref(false);

const productos: any = ref([]);
const subTotal = ref(0);

watch(
  getCarritoProductos,
  (value: any) => {
    productos.value = value;

    // Obtener subtotal
    subTotal.value = 0;
    value.forEach((producto: any) => {
      subTotal.value +=
        producto.precio_oferta !== undefined && producto.precio_oferta !== 0
          ? producto.precio_oferta * producto.cantidad
          : producto.precio_regular * producto.cantidad;
    });
  },
  { deep: true, immediate: true }
);

const mostrarCarrito = () => {
  showCarrito.value = true;
};
$listen("mostrarCarrito", () => {
  mostrarCarrito();
});

const cerrarCarrito = () => {
  showCarrito.value = false;
};

const quitarProducto = (producto: any) => {
  quitarCarritoProducto(producto);
};
</script>

<style lang="scss" scoped>
.show-carrito {
  height: 100%;
  border: 0;

  &:focus,
  &:hover {
    box-shadow: inset 0 -4.25em 0 0 #ff6900;
  }
}

.carrito-sidebar {
  display: flex;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba($color: #000000, $alpha: 0.4);
  z-index: 1000;

  .empty-space {
    width: stretch;
    height: 100%;
    @media screen and (max-width: 768px) {
      display: none;
    }
  }

  .carrito {
    width: 100%;
    max-width: 360px;
    height: 100%;
    float: right;
    background: white;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    z-index: 1010;
    @media screen and (max-width: 768px) {
      max-width: 100%;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 20px;
      border-bottom: 2px solid rgba($color: #000000, $alpha: 0.2);
    }

    .lista-productos {
      height: stretch;
      overflow-y: scroll;

      .no-items {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        margin-top: 1rem;

        i {
          font-size: 90px;
        }
      }

      .productos {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 10px;

        .producto {
          display: flex;
          align-items: center;
          gap: 1rem;

          .titulo {
            font-size: 20px;
          }

          .precio {
            font-size: 18px;

            span {
              color: $primary;
              font-weight: 700;
            }
          }

          .quitar-producto {
            padding: 10px;
          }
        }
      }
    }

    .footer {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 15px 20px;
      border-top: 2px solid rgba($color: #000000, $alpha: 0.2);

      .sub-total {
        font-size: 20px;
        font-weight: 700;

        span {
          color: $primary;
        }
      }
    }
  }
}
</style>