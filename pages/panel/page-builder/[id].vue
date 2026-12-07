<!-- pages/panel/page-builder/[id].vue -->
<template>
  <div class="page-builder">
    <div class="top-bar">
      <button @click="goBack" class="btn-alt">← Volver</button>
      <h2>{{ pageData?.name }}</h2>
      <div class="actions">
        <button @click="addSection" class="btn-alt">➕ Agregar Sección</button>
        <button @click="savePage" class="btn-alt">💾 Guardar</button>
        <button @click="publishPage" class="btn-alt">🚀 Publicar</button>
      </div>
    </div>

    <div class="builder-container">
      <div class="sidebar">
        <h3>Componentes</h3>
        <div class="components-list">
          <div
            v-for="block in availableBlocks"
            :key="block.type"
            class="component-item"
            draggable="true"
            @dragstart="onDragStart($event, block)"
          >
            <span>{{ block.icon }}</span>
            <span>{{ block.label }}</span>
          </div>
        </div>
      </div>

      <div class="canvas">
        <div class="sections-container">
          <VueDraggable
            v-model="pageSections"
            :animation="150"
            handle=".section-drag-handle"
            @end="updateSectionOrder"
          >
            <div
              v-for="(section, sectionIndex) in pageSections"
              :key="section.id"
              class="section-wrapper"
              :class="{ active: selectedSection?.id === section.id }"
            >
              <div class="section-header">
                <span class="section-drag-handle">⋮⋮</span>
                <span class="section-title"
                  >Sección {{ sectionIndex + 1 }}</span
                >
                <div class="section-actions">
                  <button @click="configureSection(section)" title="Configurar">
                    ⚙️
                  </button>
                  <button
                    @click="duplicateSection(sectionIndex)"
                    title="Duplicar"
                  >
                    📋
                  </button>
                  <button @click="deleteSection(sectionIndex)" title="Eliminar">
                    🗑️
                  </button>
                </div>
              </div>

              <div
                class="columns-container"
                :style="getColumnGridStyle(section.layout)"
              >
                <div
                  v-for="(column, columnIndex) in section.columns"
                  :key="column.id"
                  class="column-wrapper"
                  @drop="onDropInColumn($event, sectionIndex, columnIndex)"
                  @dragover.prevent
                  @dragenter.prevent
                >
                  <div class="column-label">Columna {{ columnIndex + 1 }}</div>

                  <VueDraggable
                    v-model="column.blocks"
                    :animation="150"
                    handle=".block-drag-handle"
                    group="blocks"
                    @end="updateBlockOrder(sectionIndex, columnIndex)"
                  >
                    <div
                      v-for="(block, blockIndex) in column.blocks"
                      :key="block.id"
                      class="block-wrapper"
                      :class="{ active: selectedBlock?.id === block.id }"
                      @click.stop="
                        selectBlock(block, sectionIndex, columnIndex)
                      "
                    >
                      <div class="block-controls">
                        <span class="block-drag-handle">⋮⋮</span>
                        <button @click.stop="editBlock(block)">✏️</button>
                        <button
                          @click.stop="
                            duplicateBlock(
                              sectionIndex,
                              columnIndex,
                              blockIndex
                            )
                          "
                        >
                          📋
                        </button>
                        <button
                          @click.stop="
                            deleteBlock(sectionIndex, columnIndex, blockIndex)
                          "
                        >
                          🗑️
                        </button>
                      </div>
                      <component
                        :is="getComponent(block.type)"
                        v-bind="block.props"
                      />
                    </div>
                  </VueDraggable>

                  <div v-if="column.blocks.length === 0" class="empty-column">
                    Arrastra componentes aquí
                  </div>
                </div>
              </div>
            </div>
          </VueDraggable>

          <div v-if="pageSections.length === 0" class="empty-state">
            <p>
              No hay secciones. Haz clic en "Agregar Sección" para comenzar.
            </p>
          </div>
        </div>
      </div>

      <!-- Panel de propiedades para bloques -->
      <div class="properties-panel" v-if="selectedBlock && blockDefinition">
        <h3>Propiedades del Bloque</h3>
        <div class="block-type-info">
          <span class="block-icon">{{ blockDefinition.icon }}</span>
          <span class="block-name">{{ blockDefinition.label }}</span>
        </div>
        <div class="properties-form">
          <ThemeBuilderPropertyField
            v-for="(field, key) in blockDefinition.fields"
            :key="key"
            :field="field"
            v-model="selectedBlock.props[key]"
          />
        </div>
      </div>

      <!-- Panel de propiedades para secciones -->
      <div class="properties-panel" v-else-if="selectedSection">
        <h3>Configuración de Sección</h3>

        <div class="property-field">
          <label>Layout Responsivo</label>
          <ThemeBuilderLayoutConfig
            v-model="selectedSection.layout"
            @update:modelValue="updateSectionLayout"
          />
        </div>

        <div class="property-field">
          <label>Color de Fondo</label>
          <div class="color-picker">
            <input
              v-model="selectedSection.props.backgroundColor"
              type="color"
            />
            <input
              v-model="selectedSection.props.backgroundColor"
              type="text"
              placeholder="#ffffff"
              class="color-text"
            />
          </div>
        </div>

        <div class="property-field">
          <label>Padding</label>
          <input
            v-model="selectedSection.props.padding"
            type="text"
            placeholder="2rem"
          />
        </div>

        <div class="property-field">
          <label>Margin</label>
          <input
            v-model="selectedSection.props.margin"
            type="text"
            placeholder="0"
          />
        </div>
      </div>

      <div v-else class="properties-panel empty">
        <div class="empty-properties">
          <p>Selecciona un bloque o sección para editar</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { VueDraggable } from "vue-draggable-plus";
import type {
  ComponentBlock,
  BlockDefinition,
  Section,
  Column,
  LayoutConfig,
} from "~/types/page-builder";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const { availableBlocks, getComponent, getBlockDefinition } = usePageBuilder();

const pageSections = ref<Section[]>([]);
const selectedBlock = ref<ComponentBlock | null>(null);
const selectedSection = ref<Section | null>(null);
const selectedBlockLocation = ref<{
  sectionIndex: number;
  columnIndex: number;
} | null>(null);
const pageData = ref<any>(null);

const blockDefinition = computed<BlockDefinition | undefined>(() => {
  if (!selectedBlock.value) return undefined;
  return getBlockDefinition(selectedBlock.value.type);
});

const { data, pending } = await useFetch(`/api/pages/${route.params.id}`);

if (data.value) {
  pageData.value = data.value;
  pageSections.value = data.value.sections || [];
}

const addSection = () => {
  const newSection: Section = {
    id: `section-${Date.now()}`,
    columns: [
      {
        id: `column-${Date.now()}`,
        blocks: [],
        order: 0,
      },
    ],
    layout: {
      desktop: 1,
      tablet: 1,
      mobile: 1,
    },
    order: pageSections.value.length,
    props: {
      backgroundColor: "#ffffff",
      padding: "2rem",
      margin: "0",
    },
  };
  pageSections.value.push(newSection);
  selectedSection.value = newSection;
  selectedBlock.value = null;
};

const configureSection = (section: Section) => {
  selectedSection.value = section;
  selectedBlock.value = null;
};

const updateSectionLayout = () => {
  if (!selectedSection.value) return;

  const currentColumns = selectedSection.value.columns.length;
  const desktopColumns = selectedSection.value.layout.desktop;

  if (desktopColumns > currentColumns) {
    for (let i = currentColumns; i < desktopColumns; i++) {
      selectedSection.value.columns.push({
        id: `column-${Date.now()}-${i}`,
        blocks: [],
        order: i,
      });
    }
  } else if (desktopColumns < currentColumns) {
    const removedColumns = selectedSection.value.columns.splice(desktopColumns);
    removedColumns.forEach((col: any) => {
      if (col.blocks.length > 0) {
        selectedSection.value!.columns[0].blocks.push(...col.blocks);
      }
    });
  }
};

const getColumnGridStyle = (layout: LayoutConfig) => {
  return {
    display: "grid",
    gridTemplateColumns: `repeat(${layout.desktop}, 1fr)`,
    gap: "1rem",
  };
};

const duplicateSection = (index: number) => {
  const section = pageSections.value[index];
  const newSection: Section = {
    ...JSON.parse(JSON.stringify(section)),
    id: `section-${Date.now()}`,
    order: pageSections.value.length,
  };
  pageSections.value.splice(index + 1, 0, newSection);
};

const deleteSection = (index: number) => {
  if (!confirm("¿Estás seguro de eliminar esta sección?")) return;

  const sectionToDelete = pageSections.value[index];
  pageSections.value.splice(index, 1);

  if (selectedSection.value?.id === sectionToDelete.id) {
    selectedSection.value = null;
  }
};

const updateSectionOrder = () => {
  pageSections.value.forEach((section: any, index: any) => {
    section.order = index;
  });
};

const onDragStart = (event: DragEvent, block: BlockDefinition) => {
  event.dataTransfer!.effectAllowed = "copy";
  event.dataTransfer!.setData("blockType", block.type);
};

const onDropInColumn = (
  event: DragEvent,
  sectionIndex: number,
  columnIndex: number
) => {
  const blockType = event.dataTransfer!.getData("blockType");
  const block = availableBlocks.find((b) => b.type === blockType);

  if (block) {
    addBlockToColumn(block, sectionIndex, columnIndex);
  }
};

const addBlockToColumn = (
  blockTemplate: BlockDefinition,
  sectionIndex: number,
  columnIndex: number
) => {
  const newBlock: ComponentBlock = {
    id: `block-${Date.now()}`,
    type: blockTemplate.type,
    props: JSON.parse(JSON.stringify(blockTemplate.defaultProps)),
    order: pageSections.value[sectionIndex].columns[columnIndex].blocks.length,
  };
  pageSections.value[sectionIndex].columns[columnIndex].blocks.push(newBlock);
  selectedBlock.value = newBlock;
  selectedBlockLocation.value = { sectionIndex, columnIndex };
  selectedSection.value = null;
};

const selectBlock = (
  block: ComponentBlock,
  sectionIndex: number,
  columnIndex: number
) => {
  selectedBlock.value = block;
  selectedBlockLocation.value = { sectionIndex, columnIndex };
  selectedSection.value = null;
};

const editBlock = (block: ComponentBlock) => {
  selectedBlock.value = block;
  selectedSection.value = null;
};

const duplicateBlock = (
  sectionIndex: number,
  columnIndex: number,
  blockIndex: number
) => {
  const block =
    pageSections.value[sectionIndex].columns[columnIndex].blocks[blockIndex];
  const newBlock: ComponentBlock = {
    ...JSON.parse(JSON.stringify(block)),
    id: `block-${Date.now()}`,
    order: pageSections.value[sectionIndex].columns[columnIndex].blocks.length,
  };
  pageSections.value[sectionIndex].columns[columnIndex].blocks.splice(
    blockIndex + 1,
    0,
    newBlock
  );
};

const deleteBlock = (
  sectionIndex: number,
  columnIndex: number,
  blockIndex: number
) => {
  if (!confirm("¿Estás seguro de eliminar este bloque?")) return;

  const blockToDelete =
    pageSections.value[sectionIndex].columns[columnIndex].blocks[blockIndex];
  pageSections.value[sectionIndex].columns[columnIndex].blocks.splice(
    blockIndex,
    1
  );

  if (selectedBlock.value?.id === blockToDelete.id) {
    selectedBlock.value = null;
  }
};

const updateBlockOrder = (sectionIndex: number, columnIndex: number) => {
  pageSections.value[sectionIndex].columns[columnIndex].blocks.forEach(
    (block: any, index: any) => {
      block.order = index;
    }
  );
};

const savePage = async () => {
  try {
    const response: any = await $fetch(`/api/pages/${route.params.id}`, {
      method: "PUT",
      body: {
        sections: pageSections.value,
      },
    });

    if (response.error) {
      toast.error(response.message, {
        position: "top-end",
        timer: 3000,
        showCloseButton: true,
      });
      return;
    }

    toast.success(response.message, {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  } catch (err) {
    console.error(err);
    toast.error("Error al guardar la página", {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  }
};

const publishPage = async () => {
  try {
    const response: any = await $fetch(`/api/pages/${route.params.id}`, {
      method: "PUT",
      body: {
        sections: pageSections.value,
        status: "published",
      },
    });

    if (response.error) {
      toast.error(response.message, {
        position: "top-end",
        timer: 3000,
        showCloseButton: true,
      });
      return;
    }

    toast.success("Página publicada correctamente", {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  } catch (err) {
    console.error(err);
    toast.error("Error al publicar la página", {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  }
};

const goBack = () => {
  router.push("/panel/page-builder");
};
</script>

<style scoped>
.page-builder {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f9fafb;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.top-bar h2 {
  flex: 1;
  text-align: center;
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.builder-container {
  display: grid;
  grid-template-columns: 250px 1fr 320px;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  background: white;
  padding: 1rem;
  overflow-y: auto;
  border-right: 1px solid #e5e7eb;
}

.sidebar h3 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #111827;
}

.components-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.component-item {
  padding: 0.875rem;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  cursor: grab;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.component-item:hover {
  border-color: #3b82f6;
  background: #eff6ff;
  transform: translateY(-2px);
}

.component-item:active {
  cursor: grabbing;
}

.canvas {
  background: #f9fafb;
  overflow-y: auto;
  padding: 2rem;
}

.sections-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.section-wrapper {
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem;
  transition: all 0.2s;
}

.section-wrapper:hover {
  border-color: #3b82f6;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
}

.section-wrapper.active {
  border-color: #3b82f6;
  background: #eff6ff;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.section-drag-handle {
  cursor: grab;
  color: #6b7280;
  font-size: 1.2rem;
}

.section-drag-handle:active {
  cursor: grabbing;
}

.section-title {
  flex: 1;
  font-weight: 600;
  color: #374151;
}

.section-actions {
  display: flex;
  gap: 0.5rem;
}

.section-actions button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.25rem;
  transition: transform 0.2s;
}

.section-actions button:hover {
  transform: scale(1.2);
}

.columns-container {
  min-height: 100px;
}

.column-wrapper {
  background: #f9fafb;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 1rem;
  min-height: 150px;
}

.column-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 0.75rem;
  text-transform: uppercase;
}

.block-wrapper {
  position: relative;
  margin-bottom: 1rem;
  border: 2px solid #e5e7eb;
  padding: 1rem;
  border-radius: 8px;
  background: white;
  transition: all 0.2s;
}

.block-wrapper:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
}

.block-wrapper.active {
  border-color: #3b82f6;
  background: #eff6ff;
}

.block-controls {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: white;
  padding: 0.5rem;
  display: flex;
  gap: 0.5rem;
  opacity: 0;
  transition: opacity 0.2s;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 10;
}

.block-wrapper:hover .block-controls {
  opacity: 1;
}

.block-drag-handle {
  cursor: grab;
  color: #6b7280;
}

.block-drag-handle:active {
  cursor: grabbing;
}

.block-controls button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.25rem;
  transition: transform 0.2s;
}

.block-controls button:hover {
  transform: scale(1.2);
}

.empty-column {
  text-align: center;
  padding: 2rem;
  color: #9ca3af;
  font-size: 0.875rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #9ca3af;
  font-size: 1.125rem;
  background: white;
  border: 2px dashed #e5e7eb;
  border-radius: 8px;
}

.properties-panel {
  background: white;
  padding: 1.5rem;
  overflow-y: auto;
  border-left: 1px solid #e5e7eb;
}

.properties-panel.empty {
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-properties {
  text-align: center;
  color: #9ca3af;
  padding: 2rem;
}

.properties-panel h3 {
  margin-bottom: 1rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.block-type-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 6px;
  margin-bottom: 1.5rem;
}

.block-icon {
  font-size: 1.5rem;
}

.block-name {
  font-weight: 500;
  color: #374151;
}

.properties-form {
  display: flex;
  flex-direction: column;
}

.property-field {
  margin-bottom: 1.5rem;
}

.property-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
  color: #374151;
}

.property-field input[type="text"],
.property-field input[type="number"] {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

.color-picker {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.color-picker input[type="color"] {
  width: 60px;
  height: 40px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
}

.color-picker .color-text {
  flex: 1;
}
</style>
