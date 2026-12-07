<template>
  <div>
    <div class="panel-box mb-2 cabecera">
      <h1>Rótulo de Guía de Remisión</h1>
      <div class="acciones">
        <button class="btn-alt" @click="agregar('texto')">+ Texto / Campo</button>
        <button class="btn-alt" @click="agregar('imagen')">+ Imagen</button>
        <button class="btn-alt" @click="restaurar">Restaurar diseño original</button>
        <button class="btn" :disabled="guardando" @click="guardar">Guardar</button>
      </div>
    </div>

    <div v-if="plantilla" class="editor">
      <div class="panel-box elementos">
        <div class="input">
          <label>Orientación (A4)</label>
          <select v-model="plantilla.orientacion">
            <option value="landscape">Horizontal (842 x 595 pt)</option>
            <option value="portrait">Vertical (595 x 842 pt)</option>
          </select>
        </div>
        <p class="ayuda">
          Posición y tamaño en puntos (pt) desde la esquina superior izquierda. En "Valor" puedes mezclar texto
          fijo con campos de la guía, p. ej. <code>AGENCIA / {transportista.nombre}</code>.
        </p>

        <details v-for="(el, i) in plantilla.elementos" :key="el.id" class="elemento">
          <summary>
            <span>{{ el.tipo === 'imagen' ? '🖼' : 'T' }} {{ el.label || el.valor || el.src || '(vacío)' }}</span>
            <span class="summary-btns">
              <button title="Subir" @click.prevent="mover(i, -1)">↑</button>
              <button title="Bajar" @click.prevent="mover(i, 1)">↓</button>
              <button title="Eliminar" @click.prevent="plantilla.elementos.splice(i, 1)">✕</button>
            </span>
          </summary>

          <div class="grid">
            <div class="input"><label>X</label><input type="number" v-model.number="el.x" /></div>
            <div class="input"><label>Y</label><input type="number" v-model.number="el.y" /></div>
            <div class="input"><label>Ancho</label><input type="number" v-model.number="el.w" /></div>
            <div class="input"><label>Alto</label><input type="number" v-model.number="el.h" placeholder="auto" /></div>
          </div>

          <template v-if="el.tipo === 'imagen'">
            <div class="input"><label>Ruta de la imagen</label><input type="text" v-model="el.src" placeholder="/archivos/..." /></div>
            <div class="input">
              <label>Subir imagen (PNG o JPG)</label>
              <input type="file" accept="image/png,image/jpeg" @change="subirImagen($event, el)" />
            </div>
          </template>

          <template v-else>
            <div class="grid">
              <div class="input span-3"><label>Label</label><input type="text" v-model="el.label" placeholder="(sin label)" /></div>
              <div class="input"><label>Ancho label</label><input type="number" v-model.number="el.labelW" placeholder="110" /></div>
            </div>
            <div class="input">
              <label>Valor</label>
              <textarea v-model="el.valor" rows="2"></textarea>
            </div>
            <div class="input">
              <label>Insertar campo de la guía</label>
              <select @change="insertarCampo($event, el)">
                <option value="">— Elegir campo —</option>
                <option v-for="c in campos" :key="c.key" :value="c.key">{{ c.label }}</option>
              </select>
            </div>
            <div class="grid">
              <div class="input"><label>Tamaño</label><input type="number" v-model.number="el.size" placeholder="12" /></div>
              <div class="input">
                <label>Alineación</label>
                <select v-model="el.align">
                  <option :value="undefined">Izquierda</option>
                  <option value="center">Centro</option>
                  <option value="right">Derecha</option>
                </select>
              </div>
              <div class="input"><label>Color texto</label><input type="color" v-model="el.color" /></div>
              <div class="input">
                <label>Fondo <input type="checkbox" :checked="!!el.fondo" @change="el.fondo = el.fondo ? '' : '#E3242B'" /></label>
                <input v-if="el.fondo" type="color" v-model="el.fondo" />
              </div>
            </div>
            <div class="grid">
              <label class="check"><input type="checkbox" v-model="el.labelBold" /> Label en negrita</label>
              <label class="check"><input type="checkbox" v-model="el.bold" /> Valor en negrita</label>
              <label class="check"><input type="checkbox" v-model="el.ajustar" /> Ajustar a una línea</label>
              <label class="check"><input type="checkbox" v-model="el.mayus" /> Mayúsculas</label>
              <div v-if="el.fondo" class="input"><label>Redondeo</label><input type="number" v-model.number="el.radio" /></div>
            </div>
          </template>
        </details>
      </div>

      <div class="panel-box preview">
        <p class="ayuda">Vista previa con los datos de la última guía emitida.</p>
        <iframe v-if="previewUrl" :src="previewUrl" title="Vista previa del rótulo"></iframe>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios";
import { useDebounceFn } from "@vueuse/core";
import { useToast } from "~/composables/useToast";

definePageMeta({
  middleware: ["auth"],
  layout: "panel",
});

const config = useRuntimeConfig();
const toast = useToast();

const plantilla = ref<any>(null);
const plantillaDefault = ref<any>(null);
const campos = ref<{ key: string; label: string }[]>([]);
const previewUrl = ref("");
const guardando = ref(false);

const clonar = (o: any) => JSON.parse(JSON.stringify(o));

onMounted(async () => {
  const { data } = await axios.get(`${config.public.apiBase}/rotulo-guia`);
  plantilla.value = clonar(data.plantilla);
  plantillaDefault.value = data.plantillaDefault;
  campos.value = data.campos;
});

const actualizarPreview = useDebounceFn(async () => {
  try {
    const res = await fetch(`${config.public.apiBase}/rotulo-guia/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plantilla: plantilla.value }),
    });
    if (!res.ok) return;
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = URL.createObjectURL(await res.blob());
  } catch (e) {
    console.error("Error en vista previa:", e);
  }
}, 700);

watch(plantilla, actualizarPreview, { deep: true });
onBeforeUnmount(() => previewUrl.value && URL.revokeObjectURL(previewUrl.value));

const agregar = (tipo: "texto" | "imagen") => {
  const id = `${tipo}-${Date.now()}`;
  plantilla.value.elementos.push(
    tipo === "imagen"
      ? { id, tipo, x: 40, y: 40, w: 150, h: 80, src: "" }
      : { id, tipo, x: 40, y: 40, w: 300, size: 14, label: "Nuevo:", labelW: 110, valor: "" }
  );
};

const mover = (i: number, dir: number) => {
  const els = plantilla.value.elementos;
  const j = i + dir;
  if (j < 0 || j >= els.length) return;
  [els[i], els[j]] = [els[j], els[i]];
};

const insertarCampo = (e: any, el: any) => {
  if (!e.target.value) return;
  el.valor = `${el.valor ?? ""}{${e.target.value}}`;
  e.target.value = "";
};

const subirImagen = async (e: any, el: any) => {
  const archivo = e.target.files?.[0];
  if (!archivo) return;
  const data = new FormData();
  data.append("archivos", archivo);
  const res = await axios.post(`${config.public.apiBase}/upload/archivo`, data).catch(() => null);
  if (res?.data?.success) el.src = res.data.archivos_subidos[0].url;
  else toast.error("Error subiendo la imagen", { position: "top-end", timer: 3000, showCloseButton: true });
};

const restaurar = () => {
  if (confirm("¿Restaurar el diseño original? Se perderán los cambios no guardados.")) {
    plantilla.value = clonar(plantillaDefault.value);
  }
};

const guardar = async () => {
  guardando.value = true;
  const res = await axios
    .post(`${config.public.apiBase}/configuracion/rotulo-guia`, { valores: plantilla.value })
    .catch((e) => e.response);
  guardando.value = false;
  const ok = res?.data && !res.data.error;
  toast[ok ? "success" : "error"](res?.data?.message ?? "Error al guardar", {
    position: "top-end",
    timer: 3000,
    showCloseButton: true,
  });
};
</script>

<style lang="scss" scoped>
.cabecera {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.editor {
  display: grid;
  grid-template-columns: minmax(320px, 2fr) 3fr;
  gap: 1rem;
  align-items: start;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.elementos {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: calc(100vh - 180px);
  overflow-y: auto;
}

.ayuda {
  font-size: 0.85rem;
  color: #666;
}

.elemento {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 0.5rem;

  summary {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    cursor: pointer;
    font-weight: 600;

    > span:first-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .summary-btns {
    display: flex;
    gap: 0.25rem;
    flex-shrink: 0;

    button {
      padding: 0 0.5rem;
    }
  }

  .input {
    display: flex;
    flex-direction: column;
    margin-top: 0.5rem;
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  align-items: end;

  .span-3 {
    grid-column: span 3;
  }

  .check {
    grid-column: span 2;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
}

.preview {
  position: sticky;
  top: 1rem;

  iframe {
    width: 100%;
    height: calc(100vh - 220px);
    min-height: 500px;
    border: 1px solid #e0e0e0;
  }
}
</style>
