<template>
  <!-- Trigger slot -->
  <span @click="abrir" style="cursor: pointer;">
    <slot />
  </span>

  <!-- Modal overlay -->
  <Teleport to="body">
    <transition name="fade-modal">
      <div v-if="abierto" class="stock-modal-overlay" @click.self="cerrar">
        <div class="stock-modal">
          <div class="stock-modal-header">
            <div>
              <h3>Stock Multitienda</h3>
              <p v-if="data.local?.nombre_producto" class="producto-nombre-label">{{ data.local.nombre_producto }}</p>
              <p class="sku-label">SKU: <strong>{{ sku }}</strong></p>
            </div>
            <button class="btn-cerrar" @click="cerrar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="stock-modal-body">
            <div v-if="cargando" class="estado-carga">
              <i class="fas fa-spinner fa-spin"></i>
              <span>Consultando tiendas...</span>
            </div>
            <div v-else-if="error" class="estado-error">
              <i class="fas fa-exclamation-circle"></i>
              <span>{{ error }}</span>
            </div>
            <div v-else>
              <!-- Stock local -->
              <div class="tienda-row tienda-local">
                <div class="tienda-info">
                  <i class="fas fa-store"></i>
                  <span class="tienda-nombre">Esta tienda</span>
                  <Etiqueta label="Local" variant="success" />
                </div>
                <div class="tienda-stock">
                  <template v-if="data.local?.encontrado">
                    <span
                      class="cantidad-numero"
                      :class="`cantidad-${data.local.variant}`"
                    >
                      {{ data.local.cantidad !== null && data.local.cantidad !== undefined ? data.local.cantidad : '—' }}
                    </span>
                    <span class="cantidad-label">unid.</span>
                    <Etiqueta :label="data.local.estado" :variant="data.local.variant" />
                  </template>
                  <Etiqueta v-else label="No encontrado" variant="danger" />
                </div>
              </div>

              <!-- Sin tiendas externas -->
              <div v-if="data.externo?.length === 0" class="sin-externas">
                <i class="fas fa-info-circle"></i>
                No hay tiendas externas configuradas.
              </div>

              <!-- Tiendas externas -->
              <div
                v-for="tienda in data.externo"
                :key="tienda.tienda_id"
                class="tienda-row"
              >
                <div class="tienda-info">
                  <i class="fas fa-globe"></i>
                  <span class="tienda-nombre">{{ tienda.nombre }}</span>
                </div>
                <div class="tienda-stock">
                  <template v-if="tienda.encontrado">
                    <span
                      class="cantidad-numero"
                      :class="`cantidad-${tienda.variant}`"
                    >
                      {{ tienda.cantidad !== null && tienda.cantidad !== undefined ? tienda.cantidad : '—' }}
                    </span>
                    <span class="cantidad-label">unid.</span>
                    <Etiqueta :label="tienda.estado" :variant="tienda.variant" />
                  </template>
                  <Etiqueta v-else :label="tienda.estado || 'Sin respuesta'" variant="danger" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script lang="ts" setup>
const props = defineProps<{
  sku: string
}>()

const config = useRuntimeConfig()

const abierto = ref(false)
const cargando = ref(false)
const error = ref<string | null>(null)
const data: any = ref({})

async function abrir() {
  abierto.value = true
  await cargarStock()
}

function cerrar() {
  abierto.value = false
}

async function cargarStock() {
  if (!props.sku) return
  cargando.value = true
  error.value = null
  data.value = {}
  try {
    const res: any = await $fetch(
      `${config.public.apiBase}/stock-multitienda/${encodeURIComponent(props.sku)}`
    )
    if (res?.success) {
      data.value = res
    } else {
      error.value = res?.message ?? 'Error al obtener el stock.'
    }
  } catch {
    error.value = 'No se pudo consultar el stock.'
  } finally {
    cargando.value = false
  }
}
</script>

<style lang="scss" scoped>
.stock-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stock-modal {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.stock-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 1.2rem 1.5rem;
  background: rgba($primary, 0.06);
  border-bottom: 1px solid rgba($primary, 0.12);

  h3 {
    margin: 0 0 0.2rem;
    font-size: 1.1rem;
  }

  .producto-nombre-label {
    margin: 0.1rem 0 0.1rem;
    font-size: 0.95rem;
    font-weight: 600;
    color: #333;
  }

  .sku-label {
    margin: 0;
    font-size: 0.85rem;
    color: #666;
  }
}

.btn-cerrar {
  background: none;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  color: #888;
  padding: 0.2rem 0.4rem;

  &:hover {
    color: #333;
  }
}

.stock-modal-body {
  padding: 1.2rem 1.5rem;
}

.estado-carga,
.estado-error {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 1.5rem 0;
  justify-content: center;
  color: #666;
  font-size: 0.95rem;
}

.estado-error {
  color: #c0392b;
}

.tienda-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.8rem 0;
  border-bottom: 1px solid rgba($primary, 0.08);

  &:last-child {
    border-bottom: none;
  }

  &.tienda-local {
    background: rgba($primary, 0.03);
    margin: 0 -1.5rem;
    padding: 0.8rem 1.5rem;
    border-bottom: 1px solid rgba($primary, 0.1);
  }
}

.tienda-info {
  display: flex;
  align-items: center;
  gap: 0.6rem;

  i {
    color: $primary;
    width: 18px;
    text-align: center;
  }
}

.tienda-nombre {
  font-weight: 500;
  font-size: 0.95rem;
}

.tienda-stock {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.cantidad-numero {
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1;

  &.cantidad-success { color: #27ae60; }
  &.cantidad-warning { color: #e67e22; }
  &.cantidad-danger  { color: #c0392b; }
}

.cantidad-label {
  font-size: 0.8rem;
  color: #888;
  margin-right: 0.2rem;
}

.sin-externas {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #888;
  font-size: 0.9rem;
  padding: 1rem 0 0.5rem;

  i {
    color: $primary;
  }
}

.fade-modal-enter-active,
.fade-modal-leave-active {
  transition: opacity 0.2s ease;
}

.fade-modal-enter-from,
.fade-modal-leave-to {
  opacity: 0;
}
</style>
