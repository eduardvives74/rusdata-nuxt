<template>
  <div class="d-flex align-bottom row-gap-1">
    <div class="col-4">
      <div class="input px-1">
        <label for="">Modalidad de Traslado</label>
        <vue-select 
          :options="modalidadTrasladoOptions" 
          label="label" 
          :modelValue="modelValue.modalidadTraslado"
          @update:modelValue="updateModalidadTraslado"
          :clearable="false" 
        />
      </div>
    </div>
    <div class="col-3">
      <button type="button" class="btn btn-outline-primary" @click="usarMismoClienteComoTransportista">Usar Cliente como transportista</button>
    </div>
    <div v-if="modelValue.modalidadTraslado === 'Transporte Publico'" class="col-12">
      <div class="d-flex row-gap-1">
        <div class="col-12">
          <div class="input px-1">
            <label for="">Buscar transportista registrado (razón social o RUC)</label>
            <PanelFacturacionBuscarCliente
              tipo-documento="RUC"
              @seleccionar="(c: any) => emit('update:modelValue', { ...modelValue, rucTransportista: c.documento, razonSocialTransportista: c.nombre })"
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Motivo de Traslado</label>
            <vue-select 
              :options="motivoTrasladoOptions" 
              label="label" 
              :modelValue="modelValue.motivoTraslado"
              @update:modelValue="(val : any) => emit('update:modelValue', { ...modelValue, motivoTraslado: val })"
              :clearable="false" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Carga (KG)</label>
            <input 
              type="number" 
              :value="modelValue.carga"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, carga: Number(e.target.value) })"
              class="form-control" 
              step="0.01" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Informacion Adicional</label>
            <input 
              type="text" 
              :value="modelValue.informacionAdicional"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, informacionAdicional: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Fecha de Traslado</label>
            <input 
              type="date" 
              :value="modelValue.fechaTraslado"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, fechaTraslado: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Documento Transportista</label>
            <vue-select 
              :options="documentoTransportistaOptions" 
              label="label" 
              :modelValue="modelValue.documentoTransportista"
              @update:modelValue="(val : any) => emit('update:modelValue', { ...modelValue, documentoTransportista: val })"
              :clearable="false" 
              disabled 
            />
          </div>
        </div>
        <div class="col-4">
          <form @submit.prevent="consultaRuc" class="input px-1">
            <label for="">RUC de Transportista</label>
            <input 
              type="text" 
              :value="modelValue.rucTransportista"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, rucTransportista: e.target.value })"
              class="form-control" 
            />
          </form>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Razon Social Transportista</label>
            <input 
              type="text" 
              :value="modelValue.razonSocialTransportista"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, razonSocialTransportista: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
      </div>
    </div>
    <div v-if="modelValue.modalidadTraslado === 'Transporte Privado'" class="col-12">
      <div class="d-flex row-gap-1">
        <div class="col-12">
          <div class="input px-1">
            <label for="">Buscar transportista registrado (chofer, documento, razón social o placa)</label>
            <PanelFacturacionBuscarCliente
              endpoint="/transportista-privado"
              :etiqueta="etiquetaPrivado"
              @seleccionar="usarTransportistaPrivado"
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Motivo de Traslado</label>
            <vue-select 
              :options="motivoTrasladoOptions" 
              label="label" 
              :modelValue="modelValue.motivoTraslado"
              @update:modelValue="(val : any) => emit('update:modelValue', { ...modelValue, motivoTraslado: val })"
              :clearable="false" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Carga (KG)</label>
            <input 
              type="number" 
              :value="modelValue.carga"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, carga: Number(e.target.value) })"
              class="form-control" 
              step="0.01" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Informacion Adicional</label>
            <input 
              type="text" 
              :value="modelValue.informacionAdicional"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, informacionAdicional: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Fecha de Traslado</label>
            <input 
              type="date" 
              :value="modelValue.fechaTraslado"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, fechaTraslado: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Razon Social Transportista</label>
            <input 
              type="text" 
              :value="modelValue.razonSocialTransportista"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, razonSocialTransportista: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Certificado de Habilitación Vehicular</label>
            <input 
              type="text" 
              :value="modelValue.certificadoHabilitacion"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, certificadoHabilitacion: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Placa Transportista</label>
            <input 
              type="text" 
              :value="modelValue.placaTransportista"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, placaTransportista: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Tipo Documento Chofer</label>
            <vue-select 
              :options="documentoTransportistaOptions" 
              label="label" 
              :modelValue="modelValue.documentoTransportista"
              @update:modelValue="(val : any) => emit('update:modelValue', { ...modelValue, documentoTransportista: val })"
              :clearable="false" 
            />
          </div>
        </div>
        <div class="col-4">
          <form @submit.prevent="consultaRuc" class="input px-1">
            <label for="">Documento Chofer</label>
            <input 
              type="text" 
              :value="modelValue.rucTransportista"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, rucTransportista: e.target.value })"
              class="form-control" 
            />
          </form>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Nombre del Chofer</label>
            <input 
              type="text" 
              :value="modelValue.nombreChofer"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, nombreChofer: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Apellido del Chofer</label>
            <input 
              type="text" 
              :value="modelValue.apellidoChofer"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, apellidoChofer: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
        <div class="col-4">
          <div class="input px-1">
            <label for="">Licencia Chofer</label>
            <input 
              type="text" 
              :value="modelValue.licenciaChofer"
              @input="(e : any) => emit('update:modelValue', { ...modelValue, licenciaChofer: e.target.value })"
              class="form-control" 
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from 'axios'
import { useRuntimeConfig } from '#app'

interface TransportData {
  modalidadTraslado: string
  motivoTraslado: { value: string; label: string }
  carga: number
  informacionAdicional: string
  fechaTraslado: string
  documentoTransportista: { value: number | string; label: string }
  rucTransportista: string
  razonSocialTransportista: string
  certificadoHabilitacion: string
  placaTransportista: string
  nombreChofer: string
  apellidoChofer: string
  licenciaChofer: string
}

const props = defineProps<{
  modelValue: TransportData
}>()

const emit = defineEmits<{
  'update:modelValue': [TransportData]
  'usar-mismo-cliente': []
}>()

const config = useRuntimeConfig()

const modalidadTrasladoOptions = ['Transporte Publico', 'Transporte Privado']

const motivoTrasladoOptions = [
  { value: '01', label: 'Venta' },
  { value: '02', label: 'Compra' },
  { value: '04', label: 'Traslado entre establecimientos de la misma empresa' },
  { value: '05', label: 'Consignación' },
  { value: '06', label: 'Devolución' },
  { value: '08', label: 'Importación' },
  { value: '09', label: 'Exportación' },
  { value: '13', label: 'Otros' },
  { value: '14', label: 'Venta sujeta a confirmación del comprador' },
  { value: '18', label: 'Traslado emisor itinerante CP' },
  { value: '19', label: 'Traslado a zona primaria' },
]

const documentoTransportistaOptions = [
  { value: 0, label: 'DOC.TRIB.NO.DOM.SIN.RUC' },
  { value: 1, label: 'Documento Nacional de Identidad' },
  { value: 4, label: 'Carnet de extranjería' },
  { value: 6, label: 'Registro Unico de Contribuyentes' },
  { value: 7, label: 'Pasaporte' },
  { value: 'A', label: 'Cédula Diplomática de identidad' },
  { value: 'B', label: 'DOC.IDENT.PAIS.RESIDENCIA-NO.D' },
  { value: 'C', label: 'Tax Identification Number - TIN – Doc Trib PP.NN' },
  { value: 'D', label: 'Identification Number - IN – Doc Trib PP. JJ' },
  { value: 'E', label: 'TAM- Tarjeta Andina de Migración' },
]

const updateModalidadTraslado = (newModalidad: string) => {
  const newDocumentoTransportista = newModalidad === 'Transporte Publico'
    ? { value: 6, label: 'Registro Unico de Contribuyentes' }
    : { value: 1, label: 'Documento Nacional de Identidad' }

  emit('update:modelValue', {
    ...props.modelValue,
    modalidadTraslado: newModalidad,
    documentoTransportista: newDocumentoTransportista
  })
}

const consultaRuc = async () => {
  const tDocumento = props.modelValue.documentoTransportista.value === 6 ? 'ruc' : 'dni'
  try {
    // Primero en nuestros datos (solo RUC: razón social); si no está, Decolecta
    if (tDocumento === 'ruc') {
      const local = await axios.get(
        `${config.public.apiBase}/cliente/ruc/${props.modelValue.rucTransportista}`
      )
      if (!local.data.error && local.data.nombre) {
        emit('update:modelValue', { ...props.modelValue, razonSocialTransportista: local.data.nombre })
        return
      }
    }

    // Transporte Privado: chofer ya registrado en guías anteriores
    if (props.modelValue.modalidadTraslado === 'Transporte Privado') {
      const doc = String(props.modelValue.rucTransportista).trim()
      const { data } = await axios.get(`${config.public.apiBase}/transportista-privado`, { params: { q: doc } })
      const chofer = Array.isArray(data) && data.find((t: any) => t.rucTransportista === doc)
      if (chofer) {
        usarTransportistaPrivado(chofer)
        return
      }
    }

    const response = await axios.get(
      `${config.public.apiBase}/consulta-documento/${tDocumento}?${tDocumento}=${props.modelValue.rucTransportista}`
    )

    if (!response.data.error) {
      const datos = response.data.resultado
      const updates: Partial<TransportData> = {}

      if (tDocumento === 'ruc') {
        updates.razonSocialTransportista = datos.razon_social
      }
      
      if (tDocumento === 'dni') {
        updates.razonSocialTransportista = props.modelValue.razonSocialTransportista === '' 
          ? `${datos.full_name}`
          : props.modelValue.razonSocialTransportista
        updates.nombreChofer = datos.first_name
        updates.apellidoChofer = `${datos.first_last_name} ${datos.second_last_name}` 
      }

      emit('update:modelValue', {
        ...props.modelValue,
        ...updates
      })
    }
  } catch (error) {
    console.error('Error consultando documento:', error)
  }
}

const etiquetaPrivado = (t: any) =>
  `${t.nombreChofer ?? ''} ${t.apellidoChofer ?? ''} — ${t.rucTransportista}` +
  (t.placaTransportista ? ` — Placa ${t.placaTransportista}` : '') +
  (t.razonSocialTransportista ? ` — ${t.razonSocialTransportista}` : '')

const usarTransportistaPrivado = (t: any) => {
  emit('update:modelValue', {
    ...props.modelValue,
    documentoTransportista: t.documentoTransportista ?? props.modelValue.documentoTransportista,
    rucTransportista: t.rucTransportista ?? '',
    razonSocialTransportista: t.razonSocialTransportista ?? '',
    certificadoHabilitacion: t.certificadoHabilitacion ?? '',
    placaTransportista: t.placaTransportista ?? '',
    nombreChofer: t.nombreChofer ?? '',
    apellidoChofer: t.apellidoChofer ?? '',
    licenciaChofer: t.licenciaChofer ?? '',
  })
}

const usarMismoClienteComoTransportista = () => {
  emit('usar-mismo-cliente')
}
</script>