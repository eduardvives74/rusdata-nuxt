<template>
  <div class="location">
    <button
      type="button"
      class="location__trigger"
      aria-haspopup="dialog"
      :aria-label="saved ? 'Cambiar ubicación: ' + displayLocation : 'Elegir ubicación'"
      :title="displayLocation"
      @click="openPicker"
    >
      <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
      <span>{{ displayLocation }}</span>
      <i class="fa-solid fa-chevron-down location__chevron" aria-hidden="true"></i>
    </button>

    <dialog ref="dialog" class="location__dialog" aria-labelledby="location-title" @close="closePicker">
      <div class="location__body">
        <div class="location__heading">
          <h2 id="location-title">Elige tu ubicación</h2>
          <form method="dialog">
            <button type="submit" class="location__close" aria-label="Cerrar" autofocus>
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </form>
        </div>
        <p>Usa la ubicación de tu dispositivo o toca un punto del mapa.</p>
        <button type="button" class="location__detect" :disabled="locating" @click="locate(false)">
          <i class="fa-solid fa-location-crosshairs" aria-hidden="true"></i>
          {{ locating ? 'Buscando tu ubicación…' : 'Usar mi ubicación' }}
        </button>
        <p v-if="geoMessage" class="location__message" role="status">{{ geoMessage }}</p>

        <LazyWebHeaderLocationMap v-if="opened" :point="draft" @select="selectOnMap" />

        <div class="location__selection" aria-live="polite">
          <template v-if="draft">
            <strong>{{ resolving ? 'Identificando la zona…' : draft.label || 'Punto marcado' }}</strong>
            <span>{{ draft.lat.toFixed(4) }}, {{ draft.lng.toFixed(4) }}</span>
          </template>
          <span v-else>Selecciona un punto para continuar.</span>
        </div>

        <div class="location__footer">
          <button v-if="saved" type="button" class="location__remove" @click="removeLocation">Borrar ubicación</button>
          <button type="button" class="location__save" :disabled="!draft || resolving || locating" @click="confirmLocation">
            Confirmar ubicación
          </button>
        </div>
        <p class="location__credits">
          La selección se guarda en este navegador. Nombres de ciudades de
          <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a>
          (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>).
        </p>
      </div>
    </dialog>
  </div>
</template>

<script lang="ts" setup>
import { nearbyCity, readVisitorLocation, saveVisitorLocation } from '~/utils/visitorLocation';
import type { VisitorLocation, VisitorPoint } from '~/utils/visitorLocation';

const saved = useState<VisitorLocation | null>('visitor-location', () => null);
const draft = ref<VisitorLocation | null>(null);
const dialog = ref<HTMLDialogElement | null>(null);
const opened = ref(false);
const locating = ref(false);
const resolving = ref(false);
const geoMessage = ref('');
let operation = 0;

const displayLocation = computed(() => saved.value?.label || (saved.value ? 'Ubicación guardada' : 'Ubicación'));

onMounted(async () => {
  const previous = readVisitorLocation();
  saved.value = previous ?? null;
  if (previous !== undefined) return;
  try {
    const permission = await navigator.permissions?.query({ name: 'geolocation' });
    if (permission?.state === 'granted' && !opened.value && !saved.value && operation === 0) locate(true);
  } catch {
    // The location button also works in browsers without the Permissions API.
  }
});

function openPicker() {
  cancelPending();
  draft.value = saved.value;
  geoMessage.value = '';
  dialog.value?.showModal();
  opened.value = true;
}

function closePicker() {
  opened.value = false;
  cancelPending();
}

function cancelPending() {
  operation++;
  locating.value = false;
  resolving.value = false;
}

async function identify(point: VisitorPoint, background = false) {
  const current = ++operation;
  const selection: VisitorLocation = { ...point, label: '' };
  if (!background) {
    draft.value = selection;
    resolving.value = true;
  }

  const label = await nearbyCity(point).catch(() => '');
  if (current !== operation) return;
  const resolved = { ...selection, label };
  if (background) updateSaved(resolved);
  else {
    draft.value = resolved;
    resolving.value = false;
  }
}

function selectOnMap(point: VisitorPoint) {
  cancelPending();
  geoMessage.value = '';
  void identify(point);
}

function locate(background: boolean) {
  if (!navigator.geolocation) {
    if (!background) geoMessage.value = 'El navegador no ofrece ubicación. Marca un punto en el mapa.';
    return;
  }
  cancelPending();
  const current = operation;
  if (!background) {
    geoMessage.value = '';
    locating.value = true;
  }

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      if (current !== operation) return;
      locating.value = false;
      void identify({ lat: coords.latitude, lng: coords.longitude, source: 'device' }, background);
    },
    (error) => {
      if (current !== operation) return;
      locating.value = false;
      if (!background) {
        geoMessage.value = error.code === 1
          ? 'El permiso está bloqueado. Puedes marcar un punto en el mapa.'
          : 'No pudimos obtener tu ubicación. Intenta de nuevo o usa el mapa.';
      }
    },
    { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 },
  );
}

function updateSaved(location: VisitorLocation | null) {
  saved.value = location;
  saveVisitorLocation(location);
}

function confirmLocation() {
  if (!draft.value || resolving.value || locating.value) return;
  updateSaved(draft.value);
  dialog.value?.close();
}

function removeLocation() {
  updateSaved(null);
  dialog.value?.close();
}
</script>

<style scoped>
.location { min-width: 0; }
.location__trigger {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  max-width: 166px;
  min-height: 40px;
  padding: 0 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #e8f0fc;
  box-shadow: none;
  font-size: .85rem;
  white-space: nowrap;
}
.location__trigger:hover, .location__trigger:focus-visible { background: #ffffff1c; }
.location__trigger span { overflow: hidden; text-overflow: ellipsis; }
.location__trigger i { flex: none; color: #a6d7f6; }
.location__chevron { font-size: .63rem; }
.location__dialog {
  inset: 0;
  width: min(580px, calc(100% - 24px));
  max-height: calc(100dvh - 24px);
  margin: auto;
  padding: 0;
  border: 1px solid #dbe5ef;
  border-radius: 13px;
  background: white;
  color: var(--rus-ink);
  box-shadow: 0 18px 62px #14274c40;
}
.location__dialog::backdrop { background: #101d35a8; }
.location__body { display: grid; gap: 9px; padding: clamp(14px, 3vw, 22px); }
.location__heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.location__heading h2 { color: var(--rus-navy); font-size: clamp(1.24rem, 4vw, 1.55rem); }
.location__body > p { color: var(--rus-muted); font-size: .88rem; }
.location__close, .location__detect, .location__save, .location__remove {
  min-height: 40px;
  padding: 7px 12px;
  border: 0;
  border-radius: 6px;
  box-shadow: none;
  font-size: .84rem;
}
.location__close { min-width: 40px; padding: 0; background: #edf3fa; color: var(--rus-navy); }
.location__detect { justify-self: start; gap: 8px; background: #edf5fc; color: var(--rus-navy); }
.location__close:hover, .location__detect:hover { background: #deedf9; }
.location__save { margin-left: auto; background: var(--rus-navy); color: white; }
.location__save:hover { background: #2c5086; }
.location__save:disabled { background: #e1e6ed; color: #495767; cursor: default; }
.location__remove { background: transparent; color: var(--rus-navy); text-decoration: underline; }
.location__selection {
  display: flex;
  min-height: 39px;
  flex-wrap: wrap;
  align-items: center;
  gap: 1px 10px;
  padding: 6px 9px;
  border-radius: 5px;
  background: #f1f5fa;
  color: var(--rus-navy);
  font-size: .84rem;
}
.location__selection span { color: var(--rus-muted); }
.location__footer { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.location__body .location__message { color: #84411b; }
.location__body .location__credits { color: var(--rus-muted); font-size: .73rem; }
.location__credits a { color: var(--rus-navy); }
.location__dialog :focus-visible { outline-color: #2668a0; }
@media (max-width: 600px) {
  .location__trigger { gap: 5px; padding-inline: 3px; font-size: .8rem; }
  .location__chevron { display: none; }
}
</style>
