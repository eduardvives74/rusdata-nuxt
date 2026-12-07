<template>
  <div>
    <WebTitulos :titulo="`Finalizar Compra`" />
    <form @submit.prevent="realizarPedido()" class="container my-3">
      <div class="d-flex row p-0-sm">
        <div class="col-12 col-lg-6 detalle-facturacion">
          <h2>Detalles de Facturación</h2>

          <div class="row px-0">
            <div class="col-6 pr-1">
              <input type="text" placeholder="Nombre *" v-model="checkout.nombre" required>
            </div>
            <div class="col-6">
              <input type="text" placeholder="Apellido *" v-model="checkout.apellido" required>
            </div>
            <div class="col-12 mt-1">
              <input type="text" placeholder="Empresa [Opcional]" v-model="checkout.empresa">
            </div>
            <div class="col-12 mt-1">
              <label for="pais" class="d-block mb-1">País *</label>
              <vue-select :options="paises" label="name" v-model="checkout.direccion.pais" />
            </div>
            <div v-if="checkout.direccion.pais.name === 'Perú'" class="col-12 mt-1">
              <label for="departamento" class="d-block mb-1">Departamento *</label>
              <vue-select :options="ubigeoPeru !== null ? ubigeoPeru.departamentos : []" label="nombre_ubigeo"
                value="id_ubigeo" v-model="checkout.direccion.departamento" required />
            </div>
            <div v-else class="col-12 mt-1">
              <input type="text" placeholder="Estado" v-model="checkout.direccion.estado">
            </div>
            <div v-if="checkout.direccion.pais.name === 'Perú'" class="col-12 mt-1">
              <label for="provincia" class="d-block mb-1">Provincia *</label>
              <vue-select
                :options="checkout.direccion.departamento !== null && ubigeoPeru !== null ? ubigeoPeru.provincias[checkout.direccion.departamento.id_ubigeo] : []"
                label="nombre_ubigeo" value="id_ubigeo" v-model="checkout.direccion.provincia" />
            </div>
            <div v-else class="col-12 mt-1">
              <input type="text" placeholder="Ciudad" v-model="checkout.direccion.ciudad">
            </div>
            <div v-if="checkout.direccion.pais.name === 'Perú'" class="col-12 mt-1">
              <label for="distrito" class="d-block mb-1">Distrito *</label>
              <vue-select
                :options="checkout.direccion.provincia !== null ? ubigeoPeru.distritos[checkout.direccion.provincia.id_ubigeo] : []"
                label="nombre_ubigeo" value="id_ubigeo" v-model="checkout.direccion.distrito" />
            </div>
            <div class="col-12 mt-1">
              <input type="text" placeholder="Dirección *" v-model="checkout.direccion.direccion1" required>
            </div>
            <div class="col-12 mt-1">
              <input type="text" placeholder="Dirección Linea 2 [Opcional]" v-model="checkout.direccion.direccion2">
            </div>
            <div class="col-12 mt-1">
              <input type="text" placeholder="Código Postal [Opcional]" v-model="checkout.direccion.codigoPostal">
            </div>
            <div class="col-12 mt-1">
              <input type="text" placeholder="Teléfono *" v-model="checkout.telefono" required>
            </div>
            <div class="col-12 mt-1">
              <input name="correo" type="text" placeholder="Correo *" v-model="checkout.correo" required>
            </div>
          </div>
        </div>
        <div class="col-12 col-lg-6 pedido">
          <h2 class="text-center">Tu Pedido</h2>
          <div class="total-carrito">
            <div class="titulos">
              <strong>PRODUCTO</strong>
              <strong>SUBTOTAL</strong>
            </div>
            <div v-for="producto in productos" :key="producto._id" class="producto">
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
          </div>

          <div class="politicas-privacidad">
            Sus datos personales se utilizarán para procesar su pedido, respaldar su experiencia en este sitio web y
            para otros fines descritos en nuestras política de privacidad.
          </div>

          <div class="terminos-condiciones d-flex align-center gap-1 mb-2">
            <input type="checkbox" v-model="checkout.terminosCondiciones"> <label for="">He leído y estoy de acuerdo con
              los términos y condiciones de la web *</label>
          </div>

          <button class="btn w-100" :disabled="checkoutIncompleto">Realizar el Pedido</button>

          <transition name="fade-in" mode="out-in">
            <div v-if="error" class="error-message text-center">
              {{ errorMessage }}
            </div>
          </transition>
        </div>
      </div>
    </form>
  </div>
</template>

<script lang="ts" setup>
import { paises as paisesDB } from '~/public/paises'
import { ubigeo } from '~/public/ubigeoPeru'
import { productosStore } from "~~/store/productos";
import axios from 'axios';
const config = useRuntimeConfig();
const router = useRouter();

const { getCarritoProductos, quitarCarritoProducto } = productosStore();

const productos: any = ref([])
const subTotal = ref(0)

const error = ref(false)
const errorMessage = ref('')

watch(getCarritoProductos, (value: any) => {
  productos.value = value
  // Obtener subtotal
  subTotal.value = 0
  value.forEach((producto: any) => {
    subTotal.value += producto.precio_oferta !== undefined && producto.precio_oferta !== 0 ?
      producto.precio_oferta * producto.cantidad :
      producto.precio_regular * producto.cantidad
  });
}, { deep: true, immediate: true })

const quitarProducto = (producto: any) => {
  quitarCarritoProducto(producto)
}

const checkout: any = ref({
  nombre: '',
  apellido: '',
  empresa: '',
  direccion: {
    pais: {
      "id": 89,
      "name": "Perú"
    },
    departamento: {
      "id_ubigeo": "2625",
      "nombre_ubigeo":
        "Ancash",
      "codigo_ubigeo": "02",
      "etiqueta_ubigeo":
        "Ancash, Perú",
      "buscador_ubigeo": "ancash perú",
      "numero_hijos_ubigeo": "20",
      "nivel_ubigeo": "1",
      "id_padre_ubigeo": "2533"
    },
    provincia: '',
    distrito: '',
    estado: '',
    ciudad: '',
    direccion1: '',
    direccion2: '',
    codigoPostal: '',
  },
  telefono: '',
  correo: '',
  metodoPago: 'TBC',
  estadoPedido: 'En Espera',
  terminosCondiciones: false,
  comprobantePago: null
})

const ubigeoPeru = computed(() => {
  return ubigeo
})

const paises = computed(() => {
  return paisesDB
})

const checkoutIncompleto = computed(() => {
  if (
    checkout.value.nombre === '' ||
    checkout.value.apellido === '' ||
    checkout.value.direccion.pais === null ||
    checkout.value.direccion.pais.name === 'Perú' && checkout.value.direccion.departamento === null ||
    checkout.value.direccion.pais.name === 'Perú' && checkout.value.direccion.provincia === null ||
    checkout.value.direccion.pais.name === 'Perú' && checkout.value.direccion.distrito === null ||
    checkout.value.direccion.pais.name !== 'Perú' && checkout.value.direccion.ciudad === '' ||
    checkout.value.direccion.pais.name !== 'Perú' && checkout.value.direccion.estado === '' ||
    checkout.value.direccion.direccion1 === '' ||
    checkout.value.telefono === '' ||
    checkout.value.correo === '' ||
    checkout.value.metodoPago === '' ||
    checkout.value.terminosCondiciones === false
  ) {
    return true
  } else {
    return false
  }
})


const realizarPedido = async () => {

  error.value = false

  if (checkoutIncompleto.value) {
    error.value = true
    errorMessage.value = 'Debe completar todos sus datos'
    return false
  }
   
  const validRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
  if (!checkout.value.correo.match(validRegex)) {
    error.value = true
    errorMessage.value = 'Ingrese un correo valido'
    return false
  }

  const response = await axios({
    method: 'POST',
    url: `${config.public.apiBase}/pedidos`,
    data: {
      datosPedido: checkout.value,
      productos: productos.value
    }
  }) 

  if (response.data.success) {
    router.push(`/pedido/${response.data.pedido.nPedido}`)
  } else {
    error.value = true
    errorMessage.value = response.data.message
  }
}

</script>

<style lang="scss" scoped>
input {
  height: 46px;
}

.detalle-facturacion,
.pedido {
  padding: 2rem;
  @media screen and (max-width: 768px) {
    padding: 0;
    margin-bottom: 2rem;
  }
  h2 {
    margin-bottom: 2rem;
    font-size: 40px;
  }
}

.pedido {
  background-color: #f7f7f7;

  .total-carrito {
    padding: 1rem 1.5rem;
    background-color: white;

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

    .producto {
      align-items: flex-end;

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
}

.politicas-privacidad {
  margin: 2rem 0;
  padding: 1.25rem 0;
  border-top: 1px solid rgba($color: #000000, $alpha: 0.2);
  border-bottom: 1px solid rgba($color: #000000, $alpha: 0.2);
}
</style>