<template>
  <!-- Series de facturación -->
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12">
        <h2>Series de Facturación</h2>
      </div>
      <div class="col-3 py-1 pr-2">
        <div class="input">
          <label>Serie Proformas:</label>
          <input type="text" v-model="seriesFacturacion.proformas" />
        </div>
      </div>
      <div class="col-3 py-1 pr-2">
        <div class="input">
          <label>Serie Boletas:</label>
          <input type="text" v-model="seriesFacturacion.boletas" />
        </div>
      </div>
      <div class="col-3 py-1 pr-2">
        <div class="input">
          <label>Serie Facturas:</label>
          <input type="text" v-model="seriesFacturacion.facturas" />
        </div>
      </div>
      <div class="col-3 py-1 pr-2">
        <div class="input">
          <label>Serie Guia de Remision:</label>
          <input type="text" v-model="seriesFacturacion.guia_remision" />
        </div>
      </div>
      <div class="col-3 py-1 pr-2">
        <div class="input">
          <label>Serie Nota de Ventas:</label>
          <input type="text" v-model="seriesFacturacion.nota_venta" />
        </div>
      </div>
      <div class="col-3 py-1 pr-2">
        <div class="input">
          <label>Serie Notas de Crédito (Facturas):</label>
          <input type="text" v-model="seriesFacturacion.nota_credito" placeholder="FC01" />
        </div>
      </div>
      <div class="col-12">
        <button @click.prevent="guardarSeries()">Guardar Series</button>
      </div>
    </div>
  </div>

  <!-- Credenciales de la API de facturación -->
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12 mb-1">
        <h2>Credenciales API de Facturación</h2>
        <p class="text-muted">Las llaves se almacenan cifradas en la base de datos. Al editar, ingresa el valor completo.</p>
      </div>

      <!-- Modo activo -->
      <div class="col-12 py-1">
        <div class="input">
          <label>Modo activo:</label>
          <select v-model="credenciales.envMode">
            <option value="DEV">DEV (Desarrollo)</option>
            <option value="PRODUCCION">PRODUCCION</option>
          </select>
        </div>
      </div>

      <!-- PRODUCCIÓN -->
      <div class="col-12 mt-1">
        <h3>
          Producción
          <span v-if="estadoConfig.prod.configured" class="badge-ok">Configurado</span>
          <span v-else class="badge-warn">Sin configurar</span>
        </h3>
      </div>
      <div class="col-12 py-1">
        <div class="input">
          <label>URL del servicio:</label>
          <input type="text" v-model="credenciales.prod.url" placeholder="https://api.servicio-facturacion.com" />
        </div>
      </div>
      <div class="col-6 py-1 pr-2">
        <div class="input">
          <label>Access Key:</label>
          <input type="text" v-model="credenciales.prod.accessKey" :placeholder="estadoConfig.prod.configured ? 'Dejar vacío para conservar actual' : 'Ingresa el Access Key'" autocomplete="off" />
        </div>
      </div>
      <div class="col-6 py-1">
        <div class="input">
          <label>Secret Key:</label>
          <input type="password" v-model="credenciales.prod.secretKey" :placeholder="estadoConfig.prod.configured ? 'Dejar vacío para conservar actual' : 'Ingresa el Secret Key'" autocomplete="off" />
        </div>
      </div>

      <!-- DESARROLLO -->
      <div class="col-12 mt-1">
        <h3>
          Desarrollo (DEV)
          <span v-if="estadoConfig.dev.configured" class="badge-ok">Configurado</span>
          <span v-else class="badge-warn">Sin configurar</span>
        </h3>
      </div>
      <div class="col-12 py-1">
        <div class="input">
          <label>URL del servicio:</label>
          <input type="text" v-model="credenciales.dev.url" placeholder="https://dev-api.servicio-facturacion.com" />
        </div>
      </div>
      <div class="col-6 py-1 pr-2">
        <div class="input">
          <label>Access Key:</label>
          <input type="text" v-model="credenciales.dev.accessKey" :placeholder="estadoConfig.dev.configured ? 'Dejar vacío para conservar actual' : 'Ingresa el Access Key'" autocomplete="off" />
        </div>
      </div>
      <div class="col-6 py-1">
        <div class="input">
          <label>Secret Key:</label>
          <input type="password" v-model="credenciales.dev.secretKey" :placeholder="estadoConfig.dev.configured ? 'Dejar vacío para conservar actual' : 'Ingresa el Secret Key'" autocomplete="off" />
        </div>
      </div>

      <div class="col-12 mt-1">
        <button @click.prevent="guardarCredenciales()">Guardar Credenciales</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useToast } from "~/composables/useToast";
const toast = useToast();

// --- Series ---
const seriesFacturacion = ref({
  boletas: "",
  facturas: "",
  proformas: "",
  guia_remision: "",
  nota_venta: "",
  nota_credito: "",
});

const getSeriesFacturacion = async () => {
  try {
    const data: any = await $fetch("/api/configuracion/series-facturacion");
    if (!data.error) seriesFacturacion.value = data.valores;
  } catch (error) {
    console.error("Error al obtener series:", error);
  }
};

const guardarSeries = async () => {
  const data: any = await $fetch("/api/configuracion/series-facturacion", {
    method: "POST",
    body: { valores: seriesFacturacion.value },
  });
  if (!data.error) {
    toast.success(data.message, { position: "top-end", timer: 3000, showCloseButton: true });
  } else {
    toast.error(data.message, { position: "top-end", timer: 3000, showCloseButton: true });
  }
};

// --- Credenciales API ---
const credenciales = ref({
  envMode: "DEV",
  prod: { url: "", accessKey: "", secretKey: "" },
  dev: { url: "", accessKey: "", secretKey: "" },
});

const estadoConfig = ref({
  prod: { configured: false },
  dev: { configured: false },
});

const getCredenciales = async () => {
  try {
    const data: any = await $fetch("/api/facturacion/config");
    if (!data.error && data.valores) {
      credenciales.value.envMode = data.valores.envMode ?? "DEV";
      // Only prefill URLs — keys show as masked placeholder, not editable value
      credenciales.value.prod.url = data.valores.prod?.url ?? "";
      credenciales.value.dev.url = data.valores.dev?.url ?? "";
      estadoConfig.value.prod.configured = data.valores.prod?.configured ?? false;
      estadoConfig.value.dev.configured = data.valores.dev?.configured ?? false;
    }
  } catch (error) {
    console.error("Error al obtener credenciales:", error);
  }
};

const guardarCredenciales = async () => {
  const data: any = await $fetch("/api/facturacion/config", {
    method: "POST",
    body: {
      envMode: credenciales.value.envMode,
      prod: credenciales.value.prod,
      dev: credenciales.value.dev,
    },
  });
  if (!data.error) {
    toast.success(data.message, { position: "top-end", timer: 3000, showCloseButton: true });
    // Clear key fields after save and reload state
    credenciales.value.prod.accessKey = "";
    credenciales.value.prod.secretKey = "";
    credenciales.value.dev.accessKey = "";
    credenciales.value.dev.secretKey = "";
    await getCredenciales();
  } else {
    toast.error(data.message, { position: "top-end", timer: 3000, showCloseButton: true });
  }
};

onMounted(async () => {
  await Promise.all([getSeriesFacturacion(), getCredenciales()]);
});

onActivated(async () => {
  await Promise.all([getSeriesFacturacion(), getCredenciales()]);
});
</script>

<style lang="scss" scoped>
.text-muted {
  font-size: 13px;
  opacity: 0.7;
  margin-top: 4px;
}

h3 {
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge-ok {
  font-size: 11px;
  background: #22c55e;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-weight: normal;
}

.badge-warn {
  font-size: 11px;
  background: #f59e0b;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-weight: normal;
}
</style>
