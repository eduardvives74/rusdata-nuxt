<template>
  <div class="page-builder-list">
    <div class="header">
      <h1>Páginas Creadas</h1>
      <button @click="createNewPage" class="btn-primary">+ Nueva Página</button>
    </div>

    <div v-if="pending" class="loading">Cargando...</div>

    <div v-else-if="error" class="error">Error al cargar las páginas</div>

    <div v-else-if="pages && pages.length === 0" class="empty-state">
      <p>No hay páginas creadas aún</p>
      <button @click="createNewPage" class="btn-primary">
        Crear primera página
      </button>
    </div>

    <div v-else class="pages-grid">
      <div v-for="page in pages" :key="page._id" class="page-card">
        <div class="page-info">
          <h3>{{ page.name }}</h3>
          <p class="slug">/{{ page.slug }}</p>
          <div class="meta">
            <span :class="['status', page.status]">
              {{ page.status === "published" ? "Publicado" : "Borrador" }}
            </span>
            <span class="date">
              {{ formatDate(page.updatedAt) }}
            </span>
          </div>
        </div>
        <div class="page-actions">
          <button @click="editPage(page._id)" class="btn-whatsapp">
            ✏️ Editar
          </button>
          <button @click="duplicatePage(page)" class="btn-alt">
            📋 Duplicar
          </button>
          <button
            v-if="page.status === 'published'"
            @click="viewPage(page.slug)"
            class="btn-alt"
          >
            👁️ Ver
          </button>
          <button @click="deletePage(page._id)" class="btn-danger">
            🗑️ Eliminar
          </button>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal" @click.stop>
        <div class="col-12">
          <h2>{{ isEditing ? "Editar Página" : "Nueva Página" }}</h2>
          <form @submit.prevent="savePage">
            <div class="form-group">
              <label>Nombre de la página</label>
              <input
                v-model="formData.name"
                type="text"
                required
                placeholder="Ej: Página de inicio"
              />
            </div>
            <div class="form-group">
              <label>Slug (URL)</label>
              <input
                v-model="formData.slug"
                type="text"
                required
                placeholder="Ej: inicio"
                @input="sanitizeSlug"
              />
              <small>La URL será: /{{ formData.slug }}</small>
            </div>
            <div class="form-actions">
              <button type="button" @click="closeModal" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" class="btn-primary">
                {{ isEditing ? "Actualizar" : "Crear" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const router = useRouter();
const toast = useToast();

const { data: pages, pending, error, refresh } = await useFetch("/api/pages");

const showModal = ref(false);
const isEditing = ref(false);
const formData = ref({
  name: "",
  slug: "",
});

const createNewPage = () => {
  isEditing.value = false;
  formData.value = { name: "", slug: "" };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  formData.value = { name: "", slug: "" };
};

const sanitizeSlug = () => {
  formData.value.slug = formData.value.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
};

const savePage = async () => {
  try {
    const response: any = await $fetch("/api/pages", {
      method: "POST",
      body: formData.value,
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
    closeModal();
    refresh();

    if (response.data?._id) {
      router.push(`/panel/page-builder/${response.data._id}`);
    }
  } catch (err) {
    console.error(err);
    toast.error("Error al crear la página", {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  }
};

const editPage = (id: string) => {
  router.push(`/panel/page-builder/${id}`);
};

const duplicatePage = async (page: any) => {
  try {
    const response = await $fetch("/api/pages", {
      method: "POST",
      body: {
        name: `${page.name} (Copia)`,
        slug: `${page.slug}-copia-${Date.now()}`,
        blocks: page.blocks,
        status: "draft",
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

    toast.success("Página duplicada correctamente", {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
    refresh();
  } catch (err) {
    console.error(err);
    toast.error("Error al duplicar la página", {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  }
};

const deletePage = async (id: string) => {
  if (!confirm("¿Estás seguro de eliminar esta página?")) return;

  try {
    const response = await $fetch(`/api/pages/${id}`, {
      method: "DELETE",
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
    refresh();
  } catch (err) {
    console.error(err);
    toast.error("Error al eliminar la página", {
      position: "top-end",
      timer: 3000,
      showCloseButton: true,
    });
  }
};

const viewPage = (slug: string) => {
  window.open(`/${slug}`, "_blank");
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
</script>

<style scoped>
.page-builder-list {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2rem;
  font-weight: bold;
}

.pages-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.page-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
  transition: box-shadow 0.2s;
}

.page-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.page-info h3 {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.slug {
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.meta {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
}

.status {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status.published {
  background: #d1fae5;
  color: #065f46;
}

.status.draft {
  background: #fef3c7;
  color: #92400e;
}

.date {
  font-size: 0.75rem;
  color: #9ca3af;
}

.page-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.loading,
.error,
.empty-state {
  text-align: center;
  padding: 4rem;
  color: #6b7280;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
}

.modal h2 {
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
}

.form-group small {
  display: block;
  margin-top: 0.25rem;
  color: #6b7280;
  font-size: 0.875rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}
</style>
