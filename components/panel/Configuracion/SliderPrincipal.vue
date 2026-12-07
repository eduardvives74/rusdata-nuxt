<template>
  <div class="panel-box mb-2">
    <div class="d-flex">
      <div class="col-12">
        <h2>Slider Principal</h2>
      </div>
      <div class="col-12 py-1">
        <DraggableImageGallery v-model="localGalleryImages" :multiple="true" :apiBase="config.public.apiBase" />
      </div>
      <div class="col-12">
        <button @click="saveImages" class="btn">Guardar Cambios</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from 'axios';
import { ref } from 'vue';
import { useToast } from '~/composables/useToast';

const config = useRuntimeConfig();
const toast = useToast();

// Initialize with existing images if available
const galleryImages = ref([]);
const localGalleryImages = ref([]);

// Watch for changes in galleryImages and update localGalleryImages
watch(galleryImages, (newVal) => {
  // Use JSON parse/stringify to create a deep copy and break reactivity chain
  localGalleryImages.value = JSON.parse(JSON.stringify(newVal));
}, { immediate: true, deep: true });

// Load existing images
const loadImages = async () => {
  try {
    const response = await axios.get(`${config.public.apiBase}/configuracion/slider-principal`);
    if (!response.data.error && response.data.valores && response.data.valores.imagenes) {
      galleryImages.value = response.data.valores.imagenes;
    }
  } catch (error) {
    console.error('Error loading images:', error);
  }
};

// Save images to the server
const saveImages = async () => {
  try {
    // Update galleryImages with the current state of localGalleryImages
    galleryImages.value = JSON.parse(JSON.stringify(localGalleryImages.value));

    const response = await axios.post(`${config.public.apiBase}/configuracion/slider-principal`, {
      valores: {
        imagenes: galleryImages.value
      }
    });

    if (!response.data.error) {
      toast.success('Imágenes guardadas correctamente', {
        position: 'top-end',
        timer: 3000,
        showCloseButton: true
      });
    } else {
      toast.error('Error al guardar las imágenes', {
        position: 'top-end',
        timer: 3000,
        showCloseButton: true
      });
    }
  } catch (error) {
    console.error('Error saving images:', error);
    toast.error('Error de conexión al guardar', {
      position: 'top-end',
      timer: 3000,
      showCloseButton: true
    });
  }
};

// Load images on component mount
onMounted(() => {
  loadImages();
});
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.save-button {
  padding: 10px 20px;
  background-color: #38a169;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.save-button:hover {
  background-color: #2f855a;
}
</style>