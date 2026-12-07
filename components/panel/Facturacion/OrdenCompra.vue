<template>
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12 mb-2">
        <h2>Datos Orden de Compra</h2>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Fecha de Entrega:</label>
          <input type="date" v-model="local.fechaEntrega" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Forma de Pago:</label>
          <AutoCompleteInput
            v-model="local.formaPago"
            placeholder=""
            storageKey="formaPagoOrdenCompra"
            :maxHistory="30"
          />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Moneda:</label>
          <vue-select
            :options="monedasOpts"
            v-model="local.moneda"
            :clearable="false"
          />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Observación:</label>
          <input v-model="local.observacion" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Facturar a nombre de:</label>
          <input v-model="local.facturarNombreDe" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">RUC Facturación:</label>
          <input type="number" v-model="local.rucFacturacion" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Dirección Facturación:</label>
          <input v-model="local.direccionFacturacion" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Lugar de Entrega de Mercadería:</label>
          <input v-model="local.lugarEntregaMercaderia" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Correo Envío de Factura:</label>
          <input v-model="local.correoEnvioFactura" />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  modelValue: any;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: any): void;
}>();

// Opciones de moneda para Orden de Compra
const monedasOpts = [
  { label: "SOLES", value: "SOLES" },
  { label: "DOLAR", value: "DOLAR" },
];

// Valores por defecto
const valoresPorDefecto = {
  fechaEntrega: "",
  formaPago: "",
  moneda: { label: "SOLES", value: "SOLES" },
  observacion: "",
  facturarNombreDe: "Rusdata",
  rucFacturacion: 20610299143,
  direccionFacturacion: "",
  lugarEntregaMercaderia: "",
  correoEnvioFactura: "",
};

// Proxy local para evitar mutar props directamente
const local = reactive<any>({
  ...valoresPorDefecto,
  ...(props.modelValue || {}),
});

watch(
  () => props.modelValue,
  (val: any) => {
    Object.assign(local, { ...valoresPorDefecto, ...(val || {}) });
  },
  { deep: true }
);

watch(
  local,
  (val: any) => {
    emit("update:modelValue", { ...val });
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.input {
  padding: 0.5rem;
}
</style>
