<template>
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12 mb-2">
        <h2>Información del Cliente</h2>
      </div>

      <div class="col-12">
        <div class="input">
          <label for="">Buscar cliente registrado (nombre, razón social o documento):</label>
          <PanelFacturacionBuscarCliente @seleccionar="usarCliente" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Tipo de Documento *:</label>
          <vue-select
            :options="tipoDocumentoOpt"
            label="nombre"
            v-model="local.tipoDocumento"
            :clearable="false"
          />
        </div>
      </div>

      <div class="col-4">
        <form @submit.prevent="$emit('consulta-ruc')" class="input">
          <label for="">Número de documento *:</label>
          <input v-model="local.documento" />
          <button type="submit">Obtener Datos</button>
        </form>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Nombre *:</label>
          <input v-model="local.nombre" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Contacto:</label>
          <input v-model="local.contacto" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Dirección *:</label>
          <input v-model="local.direccion" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Referencia:</label>
          <input v-model="local.referencia" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Correo Electrónco *:</label>
          <input v-model="local.correo" />
        </div>
      </div>

      <div class="col-4">
        <div class="input">
          <label for="">Teléfono *:</label>
          <input v-model="local.telefono" />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  modelValue: any,
  tipoDocumentoOpt: any[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void
  (e: 'consulta-ruc'): void
}>()

// Usamos un proxy local para evitar mutar props directamente
const local = reactive<any>({ ...(props.modelValue || {}) })

watch(
  () => props.modelValue,
  (val : any) => {
    Object.assign(local, val || {})
  },
  { deep: true }
)

watch(
  local,
  (val : any) => {
    emit('update:modelValue', { ...val })
  },
  { deep: true }
)

// Rellena el formulario con un cliente guardado (tipoDocumento se guarda por nombre, ej: "RUC")
const usarCliente = (c: any) => {
  Object.assign(local, {
    tipoDocumento:
      props.tipoDocumentoOpt.find((o: any) => o.nombre === c.tipoDocumento) ??
      local.tipoDocumento,
    documento: c.documento ?? '',
    nombre: c.nombre ?? '',
    contacto: c.contacto ?? '',
    direccion: c.direccion ?? '',
    referencia: c.referencia ?? '',
    correo: c.correo ?? '',
    telefono: c.telefono ?? '',
  })
}
</script>

<style lang="scss" scoped>
.input {
  padding: 0.5rem;
}
</style>