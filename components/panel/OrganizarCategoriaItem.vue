<template>
  <div class="cat-item" :class="{ activa: esActiva }">
    <div
      class="cat-label"
      @click="seleccionar"
      :style="{ paddingLeft: `calc(0.5rem + ${(nivel || 0) * 0.75}rem)` }"
    >
      <button
        v-if="categoria.childrens?.length > 0"
        class="expand-btn"
        @click.stop="expandida = !expandida"
      >
        <i :class="expandida ? 'fas fa-chevron-down' : 'fas fa-chevron-right'"></i>
      </button>
      <span v-else class="expand-placeholder"></span>
      <span class="cat-nombre">{{ categoria.nombre }}</span>
      <span class="cat-count">{{ conteo }}</span>
    </div>
    <div v-if="expandida && categoria.childrens?.length > 0">
      <PanelOrganizarCategoriaItem
        v-for="child in categoria.childrens"
        :key="child._id"
        :categoria="child"
        :nivel="(nivel || 0) + 1"
        :categoriaSeleccionadaId="categoriaSeleccionadaId"
        :expandirIds="expandirIds"
        :conteos="conteos"
        @seleccionar="emit('seleccionar', $event)"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  categoria: any;
  nivel?: number;
  categoriaSeleccionadaId?: string;
  expandirIds?: Set<string>;
  conteos?: Record<string, number>;
}>();

const conteo = computed(() => props.conteos?.[props.categoria._id?.toString()] ?? 0);

const emit = defineEmits<{
  seleccionar: [categoria: any];
}>();

const expandida = ref(false);

const esActiva = computed(
  () => props.categoriaSeleccionadaId === props.categoria._id?.toString()
);

// Auto-expande si algún descendiente está seleccionado
watch(
  () => props.expandirIds,
  (ids) => {
    if (!ids) return;
    const tieneHijoSeleccionado = tieneDescendienteEn(props.categoria, ids);
    if (tieneHijoSeleccionado) expandida.value = true;
  },
  { immediate: true }
);

function tieneDescendienteEn(cat: any, ids: Set<string>): boolean {
  if (!cat.childrens?.length) return false;
  return cat.childrens.some(
    (c: any) =>
      ids.has(c._id?.toString()) || tieneDescendienteEn(c, ids)
  );
}

function seleccionar() {
  emit("seleccionar", props.categoria);
}
</script>

<style lang="scss" scoped>
.cat-item {
  .cat-label {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.35rem 0.5rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.9rem;
    user-select: none;

    &:hover {
      background: #f5f0fb;
    }
  }

  &.activa > .cat-label {
    background: $primary;
    color: white;
    font-weight: 600;
  }

  .expand-btn {
    background: none;
    border: none;
    padding: 0;
    width: 1.2rem;
    cursor: pointer;
    color: inherit;
    font-size: 0.7rem;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .expand-placeholder {
    display: inline-block;
    width: 1.2rem;
    flex-shrink: 0;
  }

  .cat-nombre {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cat-count {
    font-size: 0.7rem;
    font-weight: 600;
    background: rgba($primary, 0.12);
    color: $primary;
    border-radius: 10px;
    padding: 0.05rem 0.4rem;
    flex-shrink: 0;
    min-width: 1.4rem;
    text-align: center;
    line-height: 1.4;
  }

  &.activa > .cat-label .cat-count {
    background: rgba(255, 255, 255, 0.25);
    color: white;
  }
}
</style>
