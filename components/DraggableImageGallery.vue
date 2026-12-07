<template>
  <div class="draggable-image-gallery">
    <div class="upload-section">
      <label :for="uploadId" class="btn">
        <span v-if="!cargandoArchivo">
          <i class="fas fa-cloud-upload-alt"></i>
          {{ multiple ? "Subir Imágenes" : "Subir Imagen" }}
        </span>
        <span v-else>
          <i class="fas fa-spinner fa-spin"></i> Subiendo...
          {{ uploadPercent }}%
        </span>
      </label>
      <input
        :id="uploadId"
        type="file"
        accept="image/*"
        :multiple="multiple"
        @change="handleFileUpload"
        class="file-input"
      />
    </div>

    <!-- Error Message -->
    <div v-if="error" class="error-message">
      {{ errorMessage }}
    </div>

    <!-- Image Preview Gallery -->
    <div v-if="images.length > 0">
      <draggable
        v-model="images"
        item-key="id"
        handle=".drag-handle"
        ghost-class="ghost"
        @end="updateOrder"
        class="image-gallery"
      >
        <template #item="{ element, index }">
          <div class="image-item">
            <div class="image-preview">
              <img :src="getImageUrl(element)" :alt="`Image ${index + 1}`" />
              <div class="image-controls">
                <button class="drag-handle" title="Arrastrar para reordenar">
                  <i class="fas fa-grip-lines"></i>
                </button>
                <button
                  class="-button"
                  @click="openEditDialog(index)"
                  title="Editar título y descripción"
                >
                  <i class="fas fa-edit"></i>
                </button>
                <button
                  class="link-button"
                  @click="openLinkDialog(index)"
                  title="Añadir enlace"
                >
                  <i class="fas fa-link"></i>
                </button>
                <!-- NUEVO BOTÓN: Reemplazar imagen -->
                <button
                  class="replace-button"
                  @click="openReplaceDialog(index)"
                  title="Reemplazar imagen"
                >
                  <i class="fas fa-sync-alt"></i>
                </button>
                <button
                  class="delete-button"
                  @click="removeImage(index)"
                  title="Eliminar imagen"
                >
                  <i class="fas fa-trash"></i>
                </button>
              </div>
              <div
                v-if="element.link"
                class="link-indicator"
                :class="{ 'new-tab': element.newTab }"
              >
                <i class="fas fa-link"></i>
                <span v-if="element.newTab"
                  ><i class="fas fa-external-link-alt"></i
                ></span>
              </div>
            </div>
            <div v-if="element.title" class="image-title">
              {{ element.title }}
            </div>
            <div v-if="element.paragraph" class="image-paragraph">
              {{ element.paragraph }}
            </div>
            <div v-if="element.link" class="image-link">
              <span class="link-text">{{ truncateUrl(element.link) }}</span>
              <span v-if="element.newTab" class="new-tab-indicator"
                >(Nueva pestaña)</span
              >
            </div>
          </div>
        </template>
      </draggable>
    </div>

    <!-- Empty State -->
    <div v-else-if="!cargandoArchivo" class="empty-state">
      <p>
        No hay imágenes. Haga clic en "Subir
        {{ multiple ? "Imágenes" : "Imagen" }}" para comenzar.
      </p>
    </div>

    <!-- Link Dialog -->
    <div v-if="showLinkDialog" class="link-dialog-overlay">
      <div class="link-dialog">
        <h3>Añadir enlace a la imagen</h3>
        <div class="form-group">
          <label for="imageLink">URL del enlace:</label>
          <input
            id="imageLink"
            v-model="currentLink"
            type="url"
            placeholder="https://ejemplo.com"
            class="link-input"
          />
        </div>
        <div class="form-group checkbox">
          <input id="newTabCheckbox" v-model="currentNewTab" type="checkbox" />
          <label for="newTabCheckbox">Abrir en nueva pestaña</label>
        </div>
        <div class="dialog-buttons">
          <button @click="cancelLinkDialog" class="cancel-button">
            Cancelar
          </button>
          <button @click="saveLinkDialog" class="save-button">Guardar</button>
          <button
            v-if="currentLink"
            @click="removeLinkDialog"
            class="remove-button"
          >
            Eliminar enlace
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Dialog for Title and Paragraph -->
    <div v-if="showEditDialog" class="link-dialog-overlay">
      <div class="link-dialog">
        <h3>Editar título y descripción</h3>
        <div class="form-group">
          <label for="imageTitle">Título:</label>
          <input
            id="imageTitle"
            v-model="currentTitle"
            type="text"
            placeholder="Título de la imagen"
            class="link-input"
          />
        </div>
        <div class="form-group">
          <label for="imageParagraph">Descripción:</label>
          <textarea
            id="imageParagraph"
            v-model="currentParagraph"
            placeholder="Descripción de la imagen"
            class="paragraph-input"
            rows="3"
          ></textarea>
        </div>
        <div class="dialog-buttons">
          <button @click="cancelEditDialog" class="cancel-button">
            Cancelar
          </button>
          <button @click="saveEditDialog" class="save-button">Guardar</button>
          <button
            v-if="currentTitle || currentParagraph"
            @click="removeEditDialog"
            class="remove-button"
          >
            Eliminar texto
          </button>
        </div>
      </div>
    </div>

    <!-- NUEVO: Replace Image Dialog -->
    <div v-if="showReplaceDialog" class="link-dialog-overlay">
      <div class="link-dialog">
        <h3>Reemplazar imagen</h3>
        <div class="form-group">
          <label :for="replaceUploadId" class="btn">
            <span v-if="!replacingImage">
              <i class="fas fa-image"></i> Seleccionar nueva imagen
            </span>
            <span v-else>
              <i class="fas fa-spinner fa-spin"></i> Subiendo...
              {{ replacePercent }}%
            </span>
          </label>
          <input
            :id="replaceUploadId"
            type="file"
            accept="image/*"
            @change="handleReplaceUpload"
            class="file-input"
          />
        </div>
        <div v-if="replacePreview" class="replace-preview">
          <p>Vista previa de la nueva imagen:</p>
          <img :src="replacePreview" alt="Nueva imagen" class="preview-image" />
        </div>
        <div class="dialog-buttons">
          <button @click="cancelReplaceDialog" class="cancel-button">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import draggable from "vuedraggable";

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  multiple: {
    type: Boolean,
    default: true,
  },
  apiBase: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["update:modelValue"]);

// Generate unique ID for the file input
const uploadId = computed(() => `file-upload-${uuidv4()}`);
const replaceUploadId = computed(() => `replace-upload-${uuidv4()}`);

// Local state
const images = ref([]);
const cargandoArchivo = ref(false);
const uploadPercent = ref(0);
const error = ref(false);
const errorMessage = ref("");
const config = useRuntimeConfig();

// Link dialog state
const showLinkDialog = ref(false);
const currentImageIndex = ref(-1);
const currentLink = ref("");
const currentNewTab = ref(false);

// Edit dialog state for title and paragraph
const showEditDialog = ref(false);
const currentTitle = ref("");
const currentParagraph = ref("");

// NUEVO: Replace dialog state
const showReplaceDialog = ref(false);
const replacingImage = ref(false);
const replacePercent = ref(0);
const replacePreview = ref("");
const replaceImageIndex = ref(-1);

const isInternalUpdate = ref(false);

// Watcher for modelValue
watch(
  () => props.modelValue,
  (newVal) => {
    if (!isInternalUpdate.value) {
      images.value = JSON.parse(JSON.stringify(newVal));
    }
  },
  { immediate: true, deep: true }
);

// Watcher for images
watch(
  images,
  (newVal) => {
    if (newVal.length > 0) {
      isInternalUpdate.value = true;
      emit("update:modelValue", JSON.parse(JSON.stringify(newVal)));
      setTimeout(() => {
        isInternalUpdate.value = false;
      }, 0);
    } else {
      emit("update:modelValue", []);
    }
  },
  { deep: true }
);

// Handle file upload
const handleFileUpload = async (e) => {
  if (!e.target.files || e.target.files.length === 0) return;

  const files = props.multiple
    ? Array.from(e.target.files)
    : [e.target.files[0]];
  const data = new FormData();

  files.forEach((file) => {
    data.append("archivos", file);
  });

  cargandoArchivo.value = true;
  error.value = false;
  uploadPercent.value = 0;

  try {
    const response = await axios({
      method: "POST",
      url: `${config.public.apiBase}/upload/archivo`,
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data,
      onUploadProgress: (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded / progressEvent.total) * 100
        );
        uploadPercent.value = percent;
      },
    });

    if (response.data.success) {
      if (props.multiple) {
        response.data.archivos_subidos.forEach((image) => {
          // Initialize with empty link, title, and paragraph properties
          const imageWithProps = {
            ...image,
            link: "",
            newTab: false,
            title: "",
            paragraph: "",
          };
          images.value.push(imageWithProps);
        });
      } else {
        // Replace the existing image if not multiple
        const imageWithProps = {
          ...response.data.archivos_subidos[0],
          link: "",
          newTab: false,
          title: "",
          paragraph: "",
        };
        images.value = [imageWithProps];
      }
    } else {
      error.value = true;
      errorMessage.value = "Error subiendo archivo, intente nuevamente";
    }
  } catch (err) {
    error.value = true;
    errorMessage.value = "Error de conexión, intente nuevamente";
    console.error(err);
  } finally {
    cargandoArchivo.value = false;
    // Reset the file input
    e.target.value = "";
  }
};

// NUEVO: Handle replace image upload
const handleReplaceUpload = async (e) => {
  if (!e.target.files || e.target.files.length === 0) return;

  const file = e.target.files[0];
  const data = new FormData();
  data.append("archivos", file);

  // Store the current image data to preserve metadata
  const currentImage = images.value[replaceImageIndex.value];

  replacingImage.value = true;
  replacePercent.value = 0;
  error.value = false;

  try {
    const response = await axios({
      method: "POST",
      url: `${config.public.apiBase}/upload/archivo`,
      headers: {
        "Content-Type": "multipart/form-data",
      },
      data,
      onUploadProgress: (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded / progressEvent.total) * 100
        );
        replacePercent.value = percent;
      },
    });

    if (response.data.success) {
      const newImage = response.data.archivos_subidos[0];

      // Replace the image while preserving metadata (link, title, paragraph)
      images.value[replaceImageIndex.value] = {
        ...newImage,
        link: currentImage.link || "",
        newTab: currentImage.newTab || false,
        title: currentImage.title || "",
        paragraph: currentImage.paragraph || "",
      };

      // Close the dialog after successful upload
      setTimeout(() => {
        showReplaceDialog.value = false;
        replaceImageIndex.value = -1;
        replacePreview.value = "";
      }, 500);
    } else {
      error.value = true;
      errorMessage.value = "Error reemplazando imagen, intente nuevamente";
    }
  } catch (err) {
    error.value = true;
    errorMessage.value = "Error de conexión, intente nuevamente";
    console.error(err);
  } finally {
    replacingImage.value = false;
    // Reset the file input
    e.target.value = "";
  }
};

// NUEVO: Open replace dialog
const openReplaceDialog = (index) => {
  replaceImageIndex.value = index;
  replacePreview.value = "";
  showReplaceDialog.value = true;
};

// NUEVO: Cancel replace dialog
const cancelReplaceDialog = () => {
  showReplaceDialog.value = false;
  replaceImageIndex.value = -1;
  replacePreview.value = "";
};

// Remove an image
const removeImage = (index) => {
  images.value.splice(index, 1);
};

// Update order after drag and drop
const updateOrder = () => {
  // The draggable component automatically updates the array order
  // We just need to emit the updated value
  emit("update:modelValue", [...images.value]);
};

// Get image URL
const getImageUrl = (image) => {
  // Assuming the image object has a 'url' property
  // Adjust this based on your actual image object structure
  return image.url || image.path || image;
};

// Link dialog functions
const openLinkDialog = (index) => {
  currentImageIndex.value = index;
  const image = images.value[index];
  currentLink.value = image.link || "";
  currentNewTab.value = image.newTab || false;
  showLinkDialog.value = true;
};

const saveLinkDialog = () => {
  if (currentImageIndex.value >= 0) {
    // Ensure the URL has a protocol
    let linkValue = currentLink.value.trim();
    if (
      linkValue &&
      !linkValue.startsWith("http://") &&
      !linkValue.startsWith("https://")
    ) {
      linkValue = "https://" + linkValue;
    }

    // Update the image object with link information
    images.value[currentImageIndex.value] = {
      ...images.value[currentImageIndex.value],
      link: linkValue,
      newTab: currentNewTab.value,
    };

    // Close the dialog
    showLinkDialog.value = false;
    currentImageIndex.value = -1;
  }
};

const cancelLinkDialog = () => {
  showLinkDialog.value = false;
  currentImageIndex.value = -1;
};

const removeLinkDialog = () => {
  if (currentImageIndex.value >= 0) {
    // Remove link information
    images.value[currentImageIndex.value] = {
      ...images.value[currentImageIndex.value],
      link: "",
      newTab: false,
    };

    // Close the dialog
    showLinkDialog.value = false;
    currentImageIndex.value = -1;
  }
};

// Edit dialog functions
const openEditDialog = (index) => {
  currentImageIndex.value = index;
  const image = images.value[index];
  currentTitle.value = image.title || "";
  currentParagraph.value = image.paragraph || "";
  showEditDialog.value = true;
};

const saveEditDialog = () => {
  if (currentImageIndex.value >= 0) {
    // Update the image object with title and paragraph
    images.value[currentImageIndex.value] = {
      ...images.value[currentImageIndex.value],
      title: currentTitle.value.trim(),
      paragraph: currentParagraph.value.trim(),
    };

    // Close the dialog
    showEditDialog.value = false;
    currentImageIndex.value = -1;
  }
};

const cancelEditDialog = () => {
  showEditDialog.value = false;
  currentImageIndex.value = -1;
};

const removeEditDialog = () => {
  if (currentImageIndex.value >= 0) {
    // Remove title and paragraph
    images.value[currentImageIndex.value] = {
      ...images.value[currentImageIndex.value],
      title: "",
      paragraph: "",
    };

    // Close the dialog
    showEditDialog.value = false;
    currentImageIndex.value = -1;
  }
};

// Utility function to truncate URLs
const truncateUrl = (url) => {
  if (!url) return "";
  const maxLength = 40;
  return url.length > maxLength ? url.substring(0, maxLength) + "..." : url;
};
</script>

<style scoped>
.draggable-image-gallery {
  width: 100%;
  padding: 20px;
}

.upload-section {
  margin-bottom: 20px;
}

.btn {
  display: inline-block;
}

.btn-secondary {
  background-color: #6c757d;
  width: 100%;
  text-align: center;
  margin-bottom: 15px;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.file-input {
  display: none;
}

.error-message {
  padding: 12px;
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  border-radius: 6px;
  margin-bottom: 20px;
}

.image-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.image-item {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.image-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.image-preview {
  position: relative;
  width: 100%;
  padding-top: 75%; /* 4:3 Aspect Ratio */
  overflow: hidden;
  background-color: #f5f5f5;
}

.image-preview img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-controls {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 6px;
  opacity: 0;
  transition: opacity 0.3s;
}

.image-item:hover .image-controls {
  opacity: 1;
}

.image-controls button {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 6px;
  padding: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.2s;
  color: white;
}

.drag-handle {
  background-color: #6c757d;
  cursor: grab;
}

.drag-handle:active {
  cursor: grabbing;
}

.drag-handle:hover {
  background-color: #5a6268;
}

.-button {
  background-color: #17a2b8;
}

.-button:hover {
  background-color: #138496;
}

.link-button {
  background-color: #28a745;
}

.link-button:hover {
  background-color: #218838;
}

/* NUEVO: Estilos para el botón de reemplazar */
.replace-button {
  background-color: #ffc107;
}

.replace-button:hover {
  background-color: #e0a800;
}

.delete-button {
  background-color: #dc3545;
}

.delete-button:hover {
  background-color: #c82333;
}

.link-indicator {
  position: absolute;
  bottom: 8px;
  left: 8px;
  background-color: rgba(40, 167, 69, 0.9);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.link-indicator.new-tab {
  background-color: rgba(23, 162, 184, 0.9);
}

.image-title {
  padding: 12px;
  font-weight: bold;
  font-size: 14px;
  color: #333;
  border-top: 1px solid #eee;
}

.image-paragraph {
  padding: 0 12px 12px 12px;
  font-size: 13px;
  color: #666;
  line-height: 1.4;
}

.image-link {
  padding: 8px 12px;
  background-color: #f8f9fa;
  border-top: 1px solid #eee;
  font-size: 12px;
  color: #007bff;
  display: flex;
  align-items: center;
  gap: 6px;
}

.link-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.new-tab-indicator {
  color: #6c757d;
  font-style: italic;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #6c757d;
  font-size: 16px;
}

.ghost {
  opacity: 0.5;
  background: #f8f9fa;
}

/* Dialog Styles */
.link-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.link-dialog {
  background: white;
  padding: 24px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.link-dialog h3 {
  margin: 0 0 20px 0;
  font-size: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
}

.form-group.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group.checkbox label {
  margin-bottom: 0;
}

.form-group.checkbox input[type="checkbox"] {
  width: auto;
  margin: 0;
}

.link-input,
.paragraph-input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.link-input:focus,
.paragraph-input:focus {
  outline: none;
  border-color: #007bff;
}

.paragraph-input {
  resize: vertical;
  font-family: inherit;
}

/* NUEVO: Estilos para la vista previa de reemplazo */
.replace-preview {
  margin: 20px 0;
  text-align: center;
}

.replace-preview p {
  margin-bottom: 10px;
  font-weight: 500;
  color: #555;
}

.preview-image {
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
  border: 2px solid #ddd;
}

.dialog-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
}

.dialog-buttons button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.cancel-button {
  background-color: #6c757d;
  color: white;
}

.cancel-button:hover {
  background-color: #5a6268;
}

.save-button {
  background-color: #007bff;
  color: white;
}

.save-button:hover {
  background-color: #0056b3;
}

.remove-button {
  background-color: #dc3545;
  color: white;
}

.remove-button:hover {
  background-color: #c82333;
}

/* Responsive */
@media (max-width: 768px) {
  .image-gallery {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }

  .image-controls {
    opacity: 1;
  }

  .image-controls button {
    width: 32px;
    height: 32px;
    font-size: 12px;
  }

  .link-dialog {
    width: 95%;
    padding: 20px;
  }
}
</style>
