<template>
  <div class="panel-box d-flex flex-column mb-2 gap-1">
    <h3>Ubigeo Salida</h3>
    <PanelFacturacionSelectorUbigeo 
      :modelValue="modelValue.ubigeoSalida"
      @update:modelValue="updateUbigeoSalida"
    />
    <div class="input px-1">
      <label for="ruc">Direccion de Salida</label>
      <input 
        type="text" 
        id="direccion-salida" 
        :value="modelValue.direccionSalida"
        @input="updateDireccionSalida"
      />
    </div>
    <h3>Ubigeo Llegada</h3>
    <PanelFacturacionSelectorUbigeo 
      :modelValue="modelValue.ubigeoLlegada"
      @update:modelValue="updateUbigeoLlegada"
    />
    <div class="input px-1">
      <label for="ruc">Direccion de Entrada</label>
      <input 
        type="text" 
        id="direccion-llegada" 
        :value="modelValue.direccionLlegada"
        @input="updateDireccionLlegada"
      />
    </div>
    <PanelFacturacionSelectorTransportista 
      :modelValue="modelValue.informacionTransportista"
      @update:modelValue="updateInformacionTransportista"
      @usar-mismo-cliente="$emit('usar-mismo-cliente')"
    />
    <h3>Receptor (rótulo)</h3>
    <div class="d-flex row-gap-1">
      <div class="col-12">
        <div class="input px-1">
          <label for="">Buscar receptor registrado (nombre, documento o celular)</label>
          <PanelFacturacionBuscarCliente
            endpoint="/receptor-rotulo"
            :etiqueta="(r: any) => `${r.nombre} — ${r.documento}${r.celular ? ' — ' + r.celular : ''}`"
            @seleccionar="(r: any) => updateReceptor({ ...receptor, nombre: r.nombre ?? '', documento: r.documento ?? '', celular: r.celular ?? '' })"
          />
        </div>
      </div>
      <div class="col-3">
        <div class="input px-1">
          <label for="">Nombre de receptor</label>
          <input type="text" :value="receptor.nombre" @input="(e: any) => updateReceptor({ ...receptor, nombre: e.target.value })" />
        </div>
      </div>
      <div class="col-3">
        <div class="input px-1">
          <label for="">Documento</label>
          <input type="text" :value="receptor.documento" @input="(e: any) => updateReceptor({ ...receptor, documento: e.target.value })" />
        </div>
      </div>
      <div class="col-3">
        <div class="input px-1">
          <label for="">Celular</label>
          <input type="tel" :value="receptor.celular" @input="(e: any) => updateReceptor({ ...receptor, celular: e.target.value })" />
        </div>
      </div>
      <div class="col-3">
        <div class="input px-1">
          <label for="">Recojo</label>
          <select :value="receptor.recojo" @change="(e: any) => updateReceptor({ ...receptor, recojo: e.target.value })">
            <option value="Agencia">Agencia</option>
            <option value="A Domicilio">A Domicilio</option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { defineProps, defineEmits } from 'vue'

interface Ubigeo {
  departamento: number | null
  provincia: number | null
  distrito: number | null
  ubigeo: number | string
}

interface MotivoTraslado {
  value: string
  label: string
}

interface DocumentoTransportista {
  value: number | string
  label: string
}

interface InformacionTransportista {
  modalidadTraslado: string
  motivoTraslado: MotivoTraslado
  carga: number
  informacionAdicional: string
  fechaTraslado: string
  documentoTransportista: DocumentoTransportista
  rucTransportista: string
  razonSocialTransportista: string
  certificadoHabilitacion: string
  placaTransportista: string
  nombreChofer: string
  apellidoChofer: string
  licenciaChofer: string
}

interface FormData {
  ubigeoSalida: Ubigeo
  ubigeoLlegada: Ubigeo
  direccionSalida: string
  direccionLlegada: string
  informacionTransportista: InformacionTransportista
  receptor?: Receptor
}

interface Receptor {
  nombre: string
  documento: string
  celular: string
  recojo?: 'Agencia' | 'A Domicilio'
}

const props = defineProps<{
  modelValue: FormData
}>()

const emit = defineEmits<{
  'update:modelValue': [FormData],
  'usar-mismo-cliente': []
}>()

const updateUbigeoSalida = (newValue: Ubigeo) => {
  emit('update:modelValue', {
    ...props.modelValue,
    ubigeoSalida: newValue
  })
}

const updateUbigeoLlegada = (newValue: Ubigeo) => {
  emit('update:modelValue', {
    ...props.modelValue,
    ubigeoLlegada: newValue
  })
}

const updateDireccionSalida = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', {
    ...props.modelValue,
    direccionSalida: target.value
  })
}

const updateDireccionLlegada = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', {
    ...props.modelValue,
    direccionLlegada: target.value
  })
}

// ponytail: guías antiguas no tienen receptor; se inicializa al escribir
const receptor = computed<Receptor>(() => ({ nombre: '', documento: '', celular: '', recojo: 'Agencia', ...props.modelValue.receptor }))

const updateReceptor = (newValue: Receptor) => {
  emit('update:modelValue', {
    ...props.modelValue,
    receptor: newValue
  })
}

const updateInformacionTransportista =(newValue: InformacionTransportista) => {
  emit('update:modelValue', {
    ...props.modelValue,
    informacionTransportista: newValue
  })
}
</script>