<template>
  <div>
    <div
      ref="viewport"
      class="location-map__viewport"
      role="region"
      aria-label="Mapa para marcar tu ubicación"
    ></div>
    <p v-if="tilesUnavailable" class="location-map__notice" role="status">
      No pudimos cargar el mapa. Puedes usar la ubicación del navegador.
    </p>
    <div class="location-map__links">
      <button type="button" class="location-map__center" :disabled="tilesUnavailable" @click="selectCenter">
        Marcar centro del mapa
      </button>
      <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Reportar un error del mapa</a>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { circleMarker, map as createMap, tileLayer } from 'leaflet';
import type { CircleMarker, LatLng, Map } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { VisitorPoint } from '~/utils/visitorLocation';

const props = defineProps<{ point: VisitorPoint | null }>();
const emit = defineEmits<{ select: [point: VisitorPoint] }>();
const viewport = ref<HTMLElement | null>(null);
const tilesUnavailable = ref(false);
let map: Map | undefined;
let marker: CircleMarker | undefined;

function select(position: LatLng) {
  const { lat, lng } = position.wrap();
  emit('select', { lat, lng, source: 'map' });
}

function selectCenter() {
  if (map) select(map.getCenter());
}

function renderPoint(point: VisitorPoint | null) {
  if (!map) return;
  if (!point) {
    marker?.remove();
    marker = undefined;
    return;
  }
  const position: [number, number] = [point.lat, point.lng];
  if (marker) marker.setLatLng(position);
  else {
    marker = circleMarker(position, {
      radius: 10,
      color: '#fff',
      weight: 3,
      fillColor: '#0b709e',
      fillOpacity: 1,
      interactive: false,
    }).addTo(map);
  }
  if (point.source === 'device') map.setView(position, 14, { animate: false });
}

onMounted(() => {
  if (!viewport.value) return;
  const start: [number, number] = props.point ? [props.point.lat, props.point.lng] : [-12.0464, -77.0428];
  map = createMap(viewport.value, { scrollWheelZoom: false, worldCopyJump: true })
    .setView(start, props.point ? 14 : 11);
  const tiles = tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);
  let visibleTileLoaded = false;
  tiles.on('loading', () => { visibleTileLoaded = false; });
  tiles.on('tileload', () => { visibleTileLoaded = true; });
  tiles.on('load', () => { tilesUnavailable.value = !visibleTileLoaded; });
  map.on('click', (event) => {
    if (!tilesUnavailable.value) select(event.latlng);
  });
  renderPoint(props.point);
});

watch(
  [() => props.point?.lat, () => props.point?.lng, () => props.point?.source],
  () => renderPoint(props.point),
);
onUnmounted(() => map?.remove());
</script>

<style scoped>
.location-map__viewport {
  height: clamp(205px, 43vh, 330px);
  isolation: isolate;
  border: 1px solid #d8e3ed;
  border-radius: 8px;
  background: #e7eef4;
}
.location-map__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 2px 12px;
  margin-top: 5px;
}
.location-map__links a,
.location-map__center { color: var(--rus-navy); font-size: .79rem; }
.location-map__center {
  min-height: 34px;
  padding: 3px 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  text-decoration: underline;
}
.location-map__center:disabled { color: var(--rus-muted); text-decoration: none; }
.location-map__notice { margin-top: 7px; font-size: .83rem; color: #84411b; }
:deep(.leaflet-control-attribution),
:deep(.leaflet-control-attribution a) { font-family: Arial, sans-serif; }
</style>
