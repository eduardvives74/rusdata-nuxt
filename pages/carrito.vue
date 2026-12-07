<template>
  <div>
    <WebTitulos :titulo="`Carrito de Compras`" />
    <div class="container my-4">
      <div
        v-if="productos === undefined || productos.length === 0"
        class="no-items d-flex flex-column align-center"
      >
        <i class="far fa-cart-plus"></i>
        <h1 class="titulo mt-2">No hay productos en el carrito.</h1>
        <NuxtLink to="/tienda" class="btn">Ir a la Tienda</NuxtLink>
      </div>
      <div v-else class="d-flex row">
        <div class="col-12 col-lg-8">
          <table class="tabla-productos">
            <thead>
              <tr>
                <th class="quitar"></th>
                <th class="imagen"></th>
                <th class="nombre">Producto</th>
                <th class="precio">Precio</th>
                <th class="cantidad">Cantidad</th>
                <th class="subtotal">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="producto in productos" :key="producto._id">
                <td class="quitar">
                  <button
                    class="btn btn-transparent quitar-producto"
                    @click="quitarProducto(producto)"
                  >
                    <i class="fas fa-times"></i>
                  </button>
                </td>
                <td class="imagen">
                  <NuxtLink
                    :to="`/producto/${producto.slug}`"
                    class="imagen-producto"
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
                      width="80"
                      height="80"
                      fit="cover"
                      loading="lazy"
                    />
                  </NuxtLink>
                </td>
                <td class="nombre">
                  <NuxtLink
                    :to="`/producto/${producto.slug}`"
                    class="imagen-producto"
                  >
                    {{ producto.nombre }}
                  </NuxtLink>
                </td>
                <td class="precio">
                  <div class="precio">
                    <span>{{
                      producto.precio_oferta !== undefined &&
                      producto.precio_oferta !== 0
                        ? $USD(producto.precio_oferta)
                        : $USD(producto.precio_regular)
                    }}</span>
                  </div>
                </td>
                <td class="cantidad">
                  <div class="cantidad-producto">
                    <button
                      @click="
                        () => {
                          producto.cantidad--;
                        }
                      "
                      :disabled="producto.cantidad === 1"
                    >
                      <i class="fas fa-minus" aria-hidden="true"></i>
                    </button>
                    <input
                      type="number"
                      v-model="producto.cantidad"
                      :disabled="
                        producto.gestionar_inventario &&
                        producto.inventario.cantidad_producto === 0
                      "
                    />
                    <button
                      @click="
                        () => {
                          producto.cantidad++;
                        }
                      "
                      :disabled="
                        producto.gestionar_inventario &&
                        producto.inventario.cantidad_producto ===
                          producto.cantidad
                      "
                    >
                      <i class="fas fa-plus" aria-hidden="true"></i>
                    </button>
                  </div>
                </td>
                <td class="subtotal">
                  <div class="precio">
                    <span>{{
                      producto.precio_oferta !== undefined &&
                      producto.precio_oferta !== 0
                        ? $USD(producto.precio_oferta * producto.cantidad)
                        : $USD(producto.precio_regular * producto.cantidad)
                    }}</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="col-12 col-lg-4 px-3">
          <div class="total-carrito">
            <h2>Total del Carrito</h2>
            <div class="sub-total">
              <strong>Subtotal</strong>
              <span>{{ $USD(subTotal) }}</span>
            </div>
            <div class="envio">
              <strong>Envío gratuito</strong>
              <span>Envío gratuito</span>
            </div>
            <div class="total">
              <strong>Total</strong>
              <span>{{ $USD(subTotal) }}</span>
            </div>

            <NuxtLink to="/finalizar-compra" class="btn mt-1">
              Finalizar Compra
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { productosStore } from "~~/store/productos";
const { getCarritoProductos, quitarCarritoProducto } = productosStore();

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

const quitarProducto = (producto: any) => {
  quitarCarritoProducto(producto);
};
</script>

<style lang="scss" scoped>
.no-items {
  i {
    font-size: 120px;
  }
}

.tabla-productos {
  border: 0;
  tr,
  td,
  th {
    padding: 15px 10px;
    border: 0;
    border-bottom: 1px solid rgba($color: #000000, $alpha: 0.2);
  }
  th {
    font-family: "Bebas Neue", sans-serif;
    background: white;
    color: #000;
    font-size: 22px;
    text-align: left;
  }

  td {
    &.nombre {
      a {
        color: inherit;
        text-decoration: none;
      }
    }
  }
  .quitar {
    width: 5%;
  }

  .imagen {
    width: 10%;
  }

  .nombre {
    width: 65%;
  }

  .precio {
    width: 5%;
    .precio {
      font-weight: 700;
      color: $primary;
    }
  }

  .cantidad {
    width: 10%;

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
        -moz-appearance: textfield;

        &::-webkit-outer-spin-button,
        &::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      }
    }
  }

  .subtotal {
    width: 5%;
    .precio {
      font-weight: 700;
      color: $primary;
    }
  }
}

.total-carrito {
  border: 3px solid rgba($color: #000000, $alpha: 0.2);
  padding: 1rem 2rem;

  h2 {
    margin-bottom: 2rem;
    font-size: 30px;
  }

  .sub-total,
  .envio,
  .total {
    display: flex;
    justify-content: space-between;
    padding: 0.75rem 0;
  }

  .envio {
    border-top: 1px solid rgba($color: #000000, $alpha: 0.2);
    border-bottom: 1px solid rgba($color: #000000, $alpha: 0.2);
  }
}
</style>