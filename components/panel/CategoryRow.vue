<!-- CategoryRow.vue -->
<template>
  <!-- Current category row -->
  <tr :class="{ 'child-row': level > 0 }">
    <td>
      <input
        type="checkbox"
        name="categorias-eliminar"
        :id="categoria._id"
        :value="categoria._id"
        :checked="isSelected"
        @change="updateSelected"
      />
    </td>
    <td class="imagen">
      <img
        v-if="
          categoria.miniatura !== undefined &&
          categoria.miniatura !== null &&
          categoria.miniatura !== ''
        "
        :src="categoria.miniatura.url"
        :alt="categoria.nombre"
        class="img-fluid"
      />
      <img
        v-else
        src="/img/placeholder.webp"
        :alt="categoria.nombre"
        class="img-fluid b-radius-1"
      />
    </td>
    <td class="titulo">
      <span v-if="level > 0" class="indent">{{ indentStyle }}</span>
      {{ categoria.nombre }}
      <span class="count-badge">Cantidad: {{ conteoCategoria }}</span>
    </td>
    <td class="opciones">
      <button
        class="btn opciones-btn"
        @click="toggleOptions(categoria._id)"
        :class="{ mostrar: optActiva === categoria._id }"
      >
        <i class="fas fa-tools"></i>
        <span>Opciones</span>
        <transition name="fade-in" mode="out-in">
          <div v-if="optActiva === categoria._id" class="sub-items">
            <button @click="editCategoria(categoria)" class="btn-alt opcion">
              <i class="fa fa-pencil" aria-hidden="true"></i>
              <span>Editar</span>
            </button>
            <a
              :href="`/categoria-producto/${categoria.slug}`"
              target="_blank"
              class="btn-alt opcion"
            >
              <i class="fa fa-eye" aria-hidden="true"></i>
              <span>Ver</span>
            </a>
            <button
              class="btn-alt opcion"
              @click="eliminarCategoria(categoria._id, categoria.nombre)"
            >
              <i class="fa fa-trash" aria-hidden="true"></i>
              <span>Borrar</span>
            </button>
          </div>
        </transition>
      </button>
      <Toggle :label="`Visible`" v-model:checked="categoria.visible" />
    </td>
  </tr>

  <!-- Recursively render children -->
  <template v-if="categoria.childrens && categoria.childrens.length">
    <PanelCategoryRow
      v-for="child in categoria.childrens"
      :key="child._id"
      :categoria="child"
      :level="level + 1"
      v-model:selected="selected"
      :optActiva="optActiva"
      :conteos="conteos"
      @toggleOptions="(id : any) => emit('toggleOptions', id)"
      @editCategoria="(cat : any) => emit('editCategoria', cat)"
      @eliminarCategoria="(id : any, nombre : any) => emit('eliminarCategoria', id, nombre)"
    />
  </template>
</template>

<script setup lang="ts">
const props = defineProps({
  categoria: {
    type: Object,
    required: true,
  },
  level: {
    type: Number,
    default: 0,
  },
  selected: {
    type: Array,
    required: true,
  },
  optActiva: {
    type: String,
    default: null,
  },
  conteos: {
    type: Object as () => Record<string, number>,
    default: () => ({}),
  },
});

const conteoCategoria = computed(() => props.conteos?.[props.categoria._id?.toString()] ?? 0);
const { level, optActiva, categoria, selected } = toRefs(props);

const emit = defineEmits([
  "toggleOptions",
  "editCategoria",
  "eliminarCategoria",
  "update:selected",
]);

const isExpanded = ref(false);

function toggleSelection(id: string) {
  const newSelected = [...props.selected];
  const index = newSelected.indexOf(id);

  if (index === -1) {
    newSelected.push(id);
  } else {
    newSelected.splice(index, 1);
  }

  emit("update:selected", newSelected);
}

const indentStyle = computed(() => {
  let indent = "";
  for (let index = 0; index < level.value; index++) {
    indent += "└─";
  }
  return indent;
});

const isSelected = computed(() => {
  return props.selected.includes(props.categoria._id);
});

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};

const updateSelected = (event: any) => {
  const newSelected = [...props.selected];
  if (event.target.checked) {
    newSelected.push(props.categoria._id);
  } else {
    const index = newSelected.indexOf(props.categoria._id);
    if (index > -1) {
      newSelected.splice(index, 1);
    }
  }
  emit("update:selected", newSelected);
};

const toggleOptions = () => {
  emit("toggleOptions", props.categoria._id);
};

const editCategoria = () => {
  emit("editCategoria", props.categoria);
};

const eliminarCategoria = () => {
  emit("eliminarCategoria", props.categoria._id, props.categoria.nombre);
};
</script>

<style lang="scss" scoped>
.indent {
  color: #666;
  margin-right: 8px;
}

.count-badge {
  display: inline-block;
  font-size: 0.85rem;
  font-weight: 600;
  background: rgba($primary, 0.12);
  color: $primary;
  border-radius: 10px;
  padding: 0.1rem 0.6rem;
  margin-left: 0.5rem;
  vertical-align: middle;
  line-height: 1.5;
}

.child-row {
  background-color: rgba($color: #f5f5f5, $alpha: 0.8);
}

.opciones-btn {
  position: relative;
  margin: 0 auto;

  .sub-items {
    position: absolute;
    display: none;
    top: 100%;
    left: 0;
  }

  &.mostrar {
    .sub-items {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0.5rem;
      background: white;
      box-shadow: 0 0 20px rgba($color: $primary, $alpha: 0.25);
      z-index: 10;
    }
  }
}
</style>
