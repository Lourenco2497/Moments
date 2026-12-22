/** RFC 7946 / MongoDB 2dsphere [longitude, latitude] */
export interface GeoPoint {
  type: 'Point';
  coordinates: [longitude: number, latitude: number];
}

export interface GeoLineString {
  type: 'LineString';
  coordinates: [longitude: number, latitude: number][];
}

export interface LatLng {
  latitude: number;
  longitude: number;
}

export function toLatLng(point: GeoPoint): LatLng {
  return {
    latitude: point.coordinates[1],
    longitude: point.coordinates[0],
  };
}

export function fromLatLng(coord: LatLng): GeoPoint {
  return {
    type: 'Point',
    coordinates: [coord.longitude, coord.latitude],
  };
}

export function lineToLatLngs(line: GeoLineString): LatLng[] {
  return line.coordinates.map(([longitude, latitude]) => ({ latitude, longitude }));
}

export function toLineString(coords: LatLng[]): GeoLineString {
  return {
    type: 'LineString',
    coordinates: coords.map((c) => [c.longitude, c.latitude]),
  };
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * r * Math.asin(Math.sqrt(h));
}

export function interpolatePointAlongLine(coords: LatLng[], progress: number): LatLng | undefined {
  if (coords.length === 0) return undefined;
  if (coords.length === 1) return coords[0];

  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped === 0) return coords[0];
  if (clamped === 1) return coords[coords.length - 1];

  const segmentLengths: number[] = [];
  let totalLength = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    const len = haversineKm(coords[i], coords[i + 1]);
    segmentLengths.push(len);
    totalLength += len;
  }

  if (totalLength === 0) return coords[0];

  const targetDist = clamped * totalLength;
  let traversed = 0;
  for (let i = 0; i < segmentLengths.length; i++) {
    const segLen = segmentLengths[i];
    if (traversed + segLen >= targetDist || i === segmentLengths.length - 1) {
      const ratio = segLen > 0 ? Math.max(0, Math.min(1, (targetDist - traversed) / segLen)) : 0;
      const start = coords[i];
      const end = coords[i + 1];
      return {
        latitude: start.latitude + (end.latitude - start.latitude) * ratio,
        longitude: start.longitude + (end.longitude - start.longitude) * ratio,
      };
    }
    traversed += segLen;
  }

  return coords[coords.length - 1];
}

export function routeBounds(coords: LatLng[]) {
  if (coords.length === 0) {
    return {
      minLat: 40.64,
      maxLat: 40.66,
      minLng: -8.67,
      maxLng: -8.63,
    };
  }
  let minLat = coords[0].latitude;
  let maxLat = coords[0].latitude;
  let minLng = coords[0].longitude;
  let maxLng = coords[0].longitude;
  for (const c of coords) {
    if (c.latitude < minLat) minLat = c.latitude;
    if (c.latitude > maxLat) maxLat = c.latitude;
    if (c.longitude < minLng) minLng = c.longitude;
    if (c.longitude > maxLng) maxLng = c.longitude;
  }
  return { minLat, maxLat, minLng, maxLng };
}
