<template>
  <div class="valoraciones">
    <div class="d-flex gap-2 envolver">
      <!-- RESUMEN -->
      <div class="col-12 col-md-4 resumen">
        <template v-if="resumen.total > 0">
          <span class="promedio">{{ resumen.promedio }}</span>
          <Rating :rating="resumen.promedio" :size="22" />
          <small>{{ resumen.total }} valoracion{{ resumen.total === 1 ? "" : "es" }}</small>
          <div v-for="n in [5, 4, 3, 2, 1]" :key="n" class="barra">
            <span>{{ n }} <i class="fa fa-star" aria-hidden="true"></i></span>
            <div class="track"><div class="fill" :style="{ width: porcentaje(n) }"></div></div>
            <span>{{ resumen.distribucion[n] || 0 }}</span>
          </div>
        </template>
        <p v-else>Este producto aún no tiene valoraciones. ¡Sé el primero en opinar!</p>
      </div>

      <!-- FORMULARIO -->
      <form class="col-12 col-md-7 formulario" @submit.prevent="enviar">
        <h3>Escribe una valoración</h3>
        <div class="input">
          <label id="lbl-calificacion">Calificación *</label>
          <div class="selector-estrellas" role="radiogroup" aria-labelledby="lbl-calificacion">
            <button
              v-for="n in 5"
              :key="n"
              type="button"
              role="radio"
              :aria-checked="form.calificacion === n"
              :aria-label="`${n} estrella${n > 1 ? 's' : ''}`"
              :class="{ activa: n <= (hover || form.calificacion) }"
              @click="form.calificacion = n"
              @mouseenter="hover = n"
              @mouseleave="hover = 0"
            >
              <i class="fa fa-star" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="input">
          <label for="val-comentario">Comentario *</label>
          <textarea id="val-comentario" v-model="form.comentario" rows="4" minlength="10" maxlength="2000" required></textarea>
        </div>
        <!-- honeypot anti-spam: oculto para personas -->
        <input v-model="form.web" type="text" name="web" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <button type="submit" :disabled="enviando">{{ enviando ? "Enviando..." : "Enviar valoración" }}</button>
        <div v-if="mensaje" :class="error ? 'error-message' : 'success-message'" class="mt-1" role="status">{{ mensaje }}</div>
      </form>
    </div>

    <!-- LISTADO -->
    <div v-if="resumen.valoraciones.length" class="listado mt-2">
      <article v-for="v in resumen.valoraciones" :id="`valoracion-${v._id}`" :key="v._id" class="valoracion">
        <div class="cabecera">
          <Rating :rating="v.calificacion" :size="14" />
          <strong v-if="v.titulo">{{ v.titulo }}</strong>
        </div>
        <p>{{ v.comentario }}</p>
        <small>{{ v.nombre }} · {{ new Date(v.createdAt).toLocaleDateString("es-PE", { dateStyle: "medium" }) }}</small>
      </article>
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  productoId: string;
  resumen: { valoraciones: any[]; total: number; promedio: number; distribucion: Record<number, number> };
}>();

const form = reactive({ calificacion: 0, comentario: "", web: "" });
const hover = ref(0);
const enviando = ref(false);
const mensaje = ref("");
const error = ref(false);

const porcentaje = (n: number) =>
  props.resumen.total ? `${((props.resumen.distribucion[n] || 0) / props.resumen.total) * 100}%` : "0%";

const enviar = async () => {
  if (!form.calificacion) {
    error.value = true;
    mensaje.value = "Seleccione una calificación de 1 a 5 estrellas.";
    return;
  }
  enviando.value = true;
  try {
    const res: any = await $fetch("/api/valoraciones", { method: "POST", body: { ...form, producto: props.productoId } });
    error.value = res.error;
    mensaje.value = res.message;
    if (!res.error) Object.assign(form, { calificacion: 0, comentario: "" });
  } catch {
    error.value = true;
    mensaje.value = "Algo ha salido mal. Intente nuevamente.";
  } finally {
    enviando.value = false;
  }
};
</script>

<style lang="scss" scoped>
.envolver {
  flex-wrap: wrap;
}
.valoraciones {
  text-align: left;
}
.resumen {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  .promedio {
    font-size: 2.5rem;
    font-weight: 800;
    line-height: 1;
  }
  .barra {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    font-size: 0.85rem;
    .fa-star { color: #ffc107; }
    .track {
      flex: 1;
      height: 8px;
      background: #e4e4e4;
      border-radius: 4px;
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: #ffc107;
    }
  }
}
.formulario {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  textarea { width: 100%; resize: vertical; font: inherit; }
  .hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
}
.selector-estrellas {
  display: flex;
  gap: 0.25rem;
  button {
    background: none;
    border: 0;
    padding: 0.25rem;
    font-size: 1.6rem;
    color: #e4e4e4;
    cursor: pointer;
    &.activa { color: #ffc107; }
    &:focus-visible { outline: 2px solid currentColor; }
  }
}
.listado {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  .valoracion {
    padding-bottom: 1rem;
    border-bottom: 1px solid #e4e4e4;
    .cabecera { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    p { margin: 0.5rem 0; white-space: pre-line; }
    small { color: #6c757d; }
  }
}
</style>
