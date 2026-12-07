<template>
  <div class="filtros-cotizaciones">
    <div class="filtros-header">
      <button class="btn-toggle" @click="toggleFiltros">
        <h3>Filtros:</h3>
        <i
          class="fas"
          :class="mostrarFiltros ? 'fa-chevron-up' : 'fa-chevron-down'"
        ></i>
      </button>
    </div>

    <transition name="slide-down">
      <div v-if="mostrarFiltros" class="filtros-content">
        <div class="filtros-grid">
          <div class="filtro-item">
            <label>Serie</label>
            <input
              type="text"
              v-model="filtrosLocales.serie"
              placeholder="Ej: F001"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Numero de Serie</label>
            <input
              type="number"
              v-model.number="filtrosLocales.numeroSerie"
              placeholder="1"
              step="1"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Número de Documento</label>
            <input
              type="text"
              v-model="filtrosLocales.numeroDocumento"
              placeholder="Ej: 123"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Nombre Cliente</label>
            <input
              type="text"
              v-model="filtrosLocales.nombre"
              placeholder="Buscar por nombre"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Fecha Desde</label>
            <input
              type="date"
              v-model="filtrosLocales.fechaDesde"
              @change="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Fecha Hasta</label>
            <input
              type="date"
              v-model="filtrosLocales.fechaHasta"
              @change="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Condición</label>
            <select v-model="filtrosLocales.condicion" @change="emitirFiltros">
              <option value="">Todas</option>
              <option value="Contado">Contado</option>
              <option value="Crédito">Crédito</option>
              <option value="Transferencia">Transferencia</option>
            </select>
          </div>

          <div class="filtro-item">
            <label>Moneda</label>
            <select v-model="filtrosLocales.moneda" @change="emitirFiltros">
              <option value="">Todas</option>
              <option value="S">Soles (S/)</option>
              <option value="$">Dólares ($)</option>
            </select>
          </div>

          <div class="filtro-item">
            <label>Dirección</label>
            <input
              type="text"
              v-model="filtrosLocales.direccion"
              placeholder="Buscar por dirección"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Correo</label>
            <input
              type="text"
              v-model="filtrosLocales.correo"
              placeholder="Buscar por correo"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Teléfono</label>
            <input
              type="text"
              v-model="filtrosLocales.telefono"
              placeholder="Buscar por teléfono"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Contacto</label>
            <input
              type="text"
              v-model="filtrosLocales.contacto"
              placeholder="Buscar por contacto"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Forma de Pago</label>
            <select v-model="filtrosLocales.formaPago" @change="emitirFiltros">
              <option value="">Todas</option>
              <option value="Contado">Contado</option>
              <option value="T. Cédito">T. Crédito</option>
              <option value="Transferencia">Transferencia</option>
            </select>
          </div>

          <div class="filtro-item">
            <label>Monto Mínimo</label>
            <input
              type="number"
              v-model.number="filtrosLocales.montoMin"
              placeholder="0.00"
              step="0.01"
              @input="emitirFiltros"
            />
          </div>

          <div class="filtro-item">
            <label>Monto Máximo</label>
            <input
              type="number"
              v-model.number="filtrosLocales.montoMax"
              placeholder="0.00"
              step="0.01"
              @input="emitirFiltros"
            />
          </div>
        </div>

        <div class="filtros-actions">
          <button class="btn btn-primary" @click="aplicarFiltros">
            <i class="fas fa-filter"></i> Aplicar Filtros
          </button>
          <button class="btn btn-secondary" @click="limpiarFiltros">
            <i class="fas fa-times"></i> Limpiar Filtros
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script lang="ts" setup>
interface Filtros {
  serie: string;
  numeroSerie: number;
  numeroDocumento: string;
  nombre: string;
  fechaDesde: string;
  fechaHasta: string;
  condicion: string;
  moneda: string;
  direccion: string;
  correo: string;
  telefono: string;
  contacto: string;
  formaPago: string;
  montoMin: number | null;
  montoMax: number | null;
}

const emit = defineEmits<{
  (e: "aplicarFiltros", filtros: Filtros): void;
  (e: "limpiarFiltros"): void;
}>();

const mostrarFiltros = ref(true);

const filtrosLocales = ref<Filtros>({
  serie: "",
  numeroSerie: null,
  numeroDocumento: "",
  nombre: "",
  fechaDesde: "",
  fechaHasta: "",
  condicion: "",
  moneda: "",
  direccion: "",
  correo: "",
  telefono: "",
  contacto: "",
  formaPago: "",
  montoMin: null,
  montoMax: null,
});

const toggleFiltros = () => {
  mostrarFiltros.value = !mostrarFiltros.value;
};

let timeoutId: NodeJS.Timeout | null = null;

const emitirFiltros = () => {
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
  timeoutId = setTimeout(() => {
    aplicarFiltros();
  }, 500);
};

const aplicarFiltros = () => {
  emit("aplicarFiltros", { ...filtrosLocales.value });
};

const limpiarFiltros = () => {
  filtrosLocales.value = {
    serie: "",
    numeroSerie: null,
    numeroDocumento: "",
    nombre: "",
    fechaDesde: "",
    fechaHasta: "",
    condicion: "",
    moneda: "",
    direccion: "",
    correo: "",
    telefono: "",
    contacto: "",
    formaPago: "",
    montoMin: null,
    montoMax: null,
  };
  emit("limpiarFiltros");
};
</script>

<style lang="scss" scoped>
@use 'sass:color';

.filtros-cotizaciones {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filtros-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;

  h3 {
    margin: 0;
    font-size: 1.1rem;
    color: #333;
  }

  .btn-toggle {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0.5rem;
    color: #666;
    transition: color 0.3s ease;

    &:hover, &:active, &:focus {
      color: $primary;
      background-color: transparent;
      box-shadow: none;
    }
  }
}

.filtros-content {
  margin-top: 1rem;
}

.filtros-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.filtro-item {
  display: flex;
  flex-direction: column;

  label {
    font-weight: 600;
    margin-bottom: 0.5rem;
    color: #555;
    font-size: 0.9rem;
  }

  input,
  select {
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 0.9rem;
    transition: border-color 0.3s ease;

    &:focus {
      outline: none;
      border-color: $primary;
    }
  }

  input[type="date"] {
    cursor: pointer;
  }
}

.filtros-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid #eee;

  .btn {
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s ease;

    i {
      font-size: 0.9rem;
    }

    &.btn-primary {
      background: $primary;
      color: white;

      &:hover {
        background: color.adjust($primary, $lightness: -10%);
      }
    }

    &.btn-secondary {
      background: #6c757d;
      color: white;

      &:hover {
        background: color.adjust(#6c757d, $lightness: -10%);
      }
    }
  }
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
  max-height: 1000px;
  overflow: hidden;
}

.slide-down-enter-from,
.slide-down-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
