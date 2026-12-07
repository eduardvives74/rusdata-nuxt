<template>
  <div class="d-flex justify-center align-center">
    <button type="button" @click.prevent="visible = true">Cuotas</button>
    <transition name="fade-in-fast" mode="in-out">
      <div v-if="visible" class="modal">
        <div class="modal-container">
          <div class="header">
            <h2>CUOTAS CRÉDITO</h2>
            <button type="button" @click.prevent="visible = false" class="close">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="body d-flex">
            <!-- Generación automática -->
            <div class="col-12 px-1">
              <h3 class="seccion">Generar automáticamente</h3>
            </div>
            <div class="col-3">
              <div class="input">
                <label for="">N° de cuotas:</label>
                <input type="number" min="1" step="1" v-model.number="auto.cantidad" />
              </div>
            </div>
            <div class="col-3">
              <div class="input">
                <label for="">Días entre cuotas:</label>
                <input type="number" min="1" step="1" v-model.number="auto.dias" />
              </div>
            </div>
            <div class="col-3">
              <div class="input">
                <label for="">Fecha 1ra cuota:</label>
                <input type="date" v-model="auto.fechaInicio" />
              </div>
            </div>
            <div class="col-3 d-flex align-bottom">
              <div class="input">
                <button type="button" @click.prevent="generarCuotas()">Generar</button>
              </div>
            </div>

            <!-- Alta manual -->
            <div class="col-12 px-1">
              <h3 class="seccion">Agregar manualmente</h3>
            </div>
            <form @submit.prevent="agregarCuota()" class="col-12 d-flex">
              <div class="col-4">
                <div class="input">
                  <label for="">Fecha de Vencimiento:</label>
                  <input type="date" v-model="nuevaCuota.fechaVencimiento" />
                </div>
              </div>
              <div class="col-4">
                <div class="input">
                  <label for="">Monto:</label>
                  <div class="input-w-icon">
                    <span class="icon">{{ simbolo }}</span>
                    <input type="number" step="0.01" v-model.number="nuevaCuota.monto" />
                  </div>
                </div>
              </div>
              <div class="col-4 d-flex align-bottom">
                <div class="input">
                  <button type="submit">Agregar Cuota</button>
                </div>
              </div>
            </form>

            <!-- Listado editable -->
            <div class="col-12 px-1">
              <table class="my-1">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Fecha de Vencimiento</th>
                    <th>Monto</th>
                    <th>Quitar</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(cuota, index) in cuotas" :key="index">
                    <td>{{ index + 1 }}</td>
                    <td>
                      <input type="date" v-model="cuota.fechaVencimiento" @change="emitir()" />
                    </td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        v-model.number="cuota.monto"
                        @change="emitir()"
                      />
                    </td>
                    <td>
                      <button type="button" @click.prevent="quitarCuota(index)">
                        <i class="fas fa-times"></i>
                      </button>
                    </td>
                  </tr>
                  <tr v-if="cuotas.length === 0">
                    <td colspan="4">Sin cuotas registradas.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="col-12 px-1">
              <p :class="['resumen', { descuadre: hayDescuadre }]">
                Suma cuotas: <strong>{{ simbolo }}{{ sumaCuotas.toFixed(2) }}</strong> /
                Monto total: <strong>{{ simbolo }}{{ total.toFixed(2) }}</strong>
                <span v-if="hayDescuadre">
                  — la suma debe ser igual al monto total para emitir a crédito.
                </span>
              </p>
            </div>
          </div>

          <div class="footer">
            <button type="button" @click.prevent="visible = false">Cerrar</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script lang="ts" setup>
interface Cuota {
  fechaVencimiento: string;
  monto: number;
}

const props = defineProps<{
  modelValue: Cuota[];
  montoTotal: number;
  simbolo: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: Cuota[]): void;
}>();

const hoy = () => new Date().toISOString().substring(0, 10);

const visible = ref(false);
const cuotas = ref<Cuota[]>([...(props.modelValue ?? [])]);
const auto = ref({ cantidad: 3, dias: 30, fechaInicio: hoy() });
const nuevaCuota = ref<Cuota>({ fechaVencimiento: hoy(), monto: 0 });

watch(
  () => props.modelValue,
  (v) => {
    if (v !== cuotas.value) cuotas.value = [...(v ?? [])];
  }
);

const total = computed(() => Number(props.montoTotal) || 0);
const sumaCuotas = computed(() =>
  Number(cuotas.value.reduce((acc, c) => acc + (Number(c.monto) || 0), 0).toFixed(2))
);
const hayDescuadre = computed(
  () => cuotas.value.length > 0 && sumaCuotas.value !== Number(total.value.toFixed(2))
);

const emitir = () => emit("update:modelValue", cuotas.value);

// Suma días a una fecha "YYYY-MM-DD" en UTC para no depender del huso horario local
const sumarDias = (fecha: string, dias: number) => {
  const [y, m, d] = fecha.split("-").map(Number);
  const base = Date.UTC(y, m - 1, d) + dias * 86400000;
  return new Date(base).toISOString().substring(0, 10);
};

const generarCuotas = () => {
  const cantidad = Math.trunc(auto.value.cantidad);
  const dias = Math.trunc(auto.value.dias);
  if (cantidad < 1 || dias < 0 || !auto.value.fechaInicio || total.value <= 0) return;

  // El resto del redondeo va en la última cuota: la suma debe cuadrar exacto con
  // el importe total o SUNAT rechaza el comprobante a crédito.
  const centavos = Math.round(total.value * 100);
  const base = Math.floor(centavos / cantidad);

  cuotas.value = Array.from({ length: cantidad }, (_, i) => ({
    fechaVencimiento: sumarDias(auto.value.fechaInicio, dias * i),
    monto: (i === cantidad - 1 ? centavos - base * (cantidad - 1) : base) / 100,
  }));
  emitir();
};

const agregarCuota = () => {
  if (!nuevaCuota.value.fechaVencimiento || !nuevaCuota.value.monto) return;
  cuotas.value.push({ ...nuevaCuota.value });
  nuevaCuota.value = { fechaVencimiento: hoy(), monto: 0 };
  emitir();
};

const quitarCuota = (index: number) => {
  cuotas.value.splice(index, 1);
  emitir();
};
</script>

<style lang="scss" scoped>
// Ancho fijo: sin esto el contenedor crece hasta el 96% del viewport y queda
// debajo del sidebar del panel.
.modal .modal-container {
  width: 900px;
}

.seccion {
  font-size: 0.9rem;
  font-weight: 700;
  text-transform: uppercase;
  margin: 0.75rem 0 0.25rem;
  color: $primary;
}

.resumen {
  font-size: 0.9rem;
}

.resumen.descuadre {
  color: #dc2626;
  font-weight: 600;
}

table input {
  width: 100%;
}
</style>
