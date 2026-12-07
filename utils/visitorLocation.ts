export interface VisitorPoint {
  lat: number;
  lng: number;
  source: 'device' | 'map';
}

export interface VisitorLocation extends VisitorPoint {
  label: string;
}

type City = { lat: number; lng: number; country: string; name: string };

let cityList: Promise<City[]> | undefined;

function getCities() {
  cityList ??= $fetch<string>('/location/cities.tsv', { responseType: 'text', timeout: 3500 })
    .then((data) => data.trim().split('\n').map((line) => {
      const [lat, lng, country, name] = line.split('\t');
      return { lat: Number(lat), lng: Number(lng), country, name };
    }))
    .catch((error) => {
      cityList = undefined;
      throw error;
    });
  return cityList;
}

export async function nearbyCity(point: VisitorPoint): Promise<string> {
  const radians = Math.PI / 180;
  const latitude = point.lat * radians;
  let closest: City | undefined;
  // About 35 km. Beyond this distance, keep the selected point without assigning a city.
  let closestDistance = Math.sin(35 / (2 * 6371)) ** 2;

  for (const city of await getCities()) {
    const latitudeDifference = city.lat - point.lat;
    if (Math.abs(latitudeDifference) > 0.32) continue;
    const distance = Math.sin(latitudeDifference * radians / 2) ** 2
      + Math.cos(latitude) * Math.cos(city.lat * radians)
      * Math.sin((city.lng - point.lng) * radians / 2) ** 2;
    if (distance < closestDistance) {
      closest = city;
      closestDistance = distance;
    }
  }

  if (!closest) return '';
  const regions = new Intl.DisplayNames(['es'], { type: 'region' });
  return closest.name + ', ' + (regions.of(closest.country) || closest.country);
}

export function readVisitorLocation(): VisitorLocation | null | undefined {
  try {
    const stored = localStorage.getItem('rusdata.visitor-location');
    if (stored === null) return undefined;
    const entry = JSON.parse(stored);
    if (entry === null) return null;
    if (Number.isFinite(entry.lat) && Math.abs(entry.lat) <= 90
      && Number.isFinite(entry.lng) && Math.abs(entry.lng) <= 180
      && (entry.source === 'device' || entry.source === 'map')
      && typeof entry.label === 'string') return entry;
  } catch {
    // The browser may restrict access to storage.
  }
}

export function saveVisitorLocation(location: VisitorLocation | null) {
  try {
    localStorage.setItem('rusdata.visitor-location', JSON.stringify(location));
  } catch {
    // The selection can still be used in this tab.
  }
}
