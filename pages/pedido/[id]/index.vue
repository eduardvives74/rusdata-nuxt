<template>
  <div>
    <WebTitulos :titulo="`Pedido #${id}`" />
    <div v-if="pedido !== null" class="container my-4">
      <div class="info-pedido mb-4">
        <div class="info">
          <span>Número del Pedido:</span>
          <strong>{{ pedido.nPedido }}</strong>
        </div>
        <div class="info">
          <span>Fecha:</span>
          <strong>{{ $toDDMMYYYY(pedido.createdAt) }}</strong>
        </div>
        <div class="info">
          <span>Email:</span>
          <strong>{{ pedido.correo }}</strong>
        </div>
        <div class="info">
          <span>Total:</span>
          <strong>{{ $USD(totalPedido) }}</strong>
        </div>
        <div class="info">
          <span>Método de pago:</span>
          <strong>{{ pedido.metodoPago }}</strong>
        </div>
      </div>

      <div class="detalle-pedido mb-4">
        <h2>DETALLES DEL PEDIDO</h2>
        <div class="titulos">
          <strong>PRODUCTO</strong>
          <strong>SUBTOTAL</strong>
        </div>
        <div v-for="producto in pedido.productos" :key="producto._id" class="producto">
          <div class="nombre">
            {{ producto.nombre }} x {{ producto.cantidad }}
          </div>
          <div class="sub-total">
            <div class="precio">
              <span>{{ producto.precio_oferta !== undefined && producto.precio_oferta !== 0 ?
      $USD(producto.precio_oferta) : $USD(producto.precio_regular) }}</span>
            </div>
          </div>
        </div>
        <div class="sub-total">
          <strong>Subtotal</strong>
          <span>{{ $USD(totalPedido) }}</span>
        </div>
        <div class="envio">
          <strong>Envío gratuito</strong>
          <span>Envío gratuito</span>
        </div>
        <div class="total">
          <strong>Total</strong>
          <span>{{ $USD(totalPedido) }}</span>
        </div>
      </div>

      <div class="d-flex detalle-facturacion-container">
        <div class="col-12 col-lg-6">
          <h2 class="mb-2">DIRECCIÓN DE FACTURACIÓN</h2>
          <ul class="detalle-facturaccion">
            <li>{{ pedido.nombre }} {{  pedido.apellido }}</li>
            <li>{{ pedido.empresa }}</li>
            <li>{{ pedido.direccion.direccion1}} {{ pedido.direccion.direccion2}}</li>
            <li>{{ pedido.direccion.departamento.nombre_ubigeo}}</li>
            <li>{{ pedido.direccion.provincia.nombre_ubigeo}}</li>
            <li>{{ pedido.direccion.distrito.nombre_ubigeo}}</li>
            <li>{{ pedido.direccion.pais.name}}</li>
            <li>{{ pedido.direccion.codigoPostal}}</li>
            <li>{{ pedido.telefono}}</li>
            <li>{{ pedido.correo}}</li>
          </ul>
        </div>
        <div class="col-12 col-lg-6">
          <h2 class="mb-2">DIRECCIÓN DE ENVÍO</h2>
          <ul class="detalle-facturaccion">
            <li>{{ pedido.direccion.direccion1}} {{ pedido.direccion.direccion2}}</li>
            <li>{{ pedido.direccion.departamento.nombre_ubigeo}}</li>
            <li>{{ pedido.direccion.provincia.nombre_ubigeo}}</li>
            <li>{{ pedido.direccion.distrito.nombre_ubigeo}}</li>
            <li>{{ pedido.direccion.pais.name}}</li>
            <li>{{ pedido.direccion.codigoPostal}}</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from 'axios'
const config = useRuntimeConfig();

const route = useRoute()
const id = route.params.id

const pedido: any = ref(null)

const totalPedido = ref(0)

const getPedido = async () => {
  const response = await axios(`${config.public.apiBase}/pedidos/${id}`, {
    method: "GET",
  })
  pedido.value = response.data

  pedido.value.productos.forEach((producto: any) => {
    totalPedido.value += producto.precio_oferta !== undefined && producto.precio_oferta !== 0 ?
      producto.precio_oferta * producto.cantidad :
      producto.precio_regular * producto.cantidad
  });
}
getPedido()
</script>

<style lang="scss" scoped>
.info-pedido {
  display: flex;
  width: 100%;
  margin: 0 auto;

  .info {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: calc(100% / 5);
    border-right: 2px solid rgba($color: #000000, $alpha: 0.2);

    &:last-child {
      border-right: 0;
    }
  }
}

.detalle-pedido {
  max-width: 1000px;
  margin: 0 auto;
  h2 {
    margin-bottom: 2rem;
    font-size: 30px;
  }

  .titulos,
  .producto,
  .sub-total,
  .envio,
  .total {
    display: flex;
    justify-content: space-between;
    padding: 0.75rem 0;
  }

  .titulos {
    border-bottom: 1px solid rgba($color: #000000, $alpha: 0.2);
  }

  .producto {
    align-items: center;
    border-bottom: 1px solid rgba($color: #000000, $alpha: 0.2);
    .nombre {
      width: 80%;
    }

    .sub-total {
      width: 20%;
      text-align: right;

      .precio {
        width: 100%;
        font-weight: 700;
        color: $primary;
      }
    }
  }

  .sub-total,
  .envio,
  .total {
    span {
      font-weight: 700;
      color: $primary;
    }
  }

  .envio {
    border-top: 1px solid rgba($color: #000000, $alpha: 0.2);
    border-bottom: 1px solid rgba($color: #000000, $alpha: 0.2);
  }
}

.detalle-facturacion-container {
  max-width: 1000px;
  margin: 0 auto;
}

.detalle-facturaccion {
  list-style: none;
  line-height: 22px;
}
</style>