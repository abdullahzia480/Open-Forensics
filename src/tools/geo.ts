import { parseExif } from './metadata';

export function extractGeo(buffer: ArrayBuffer): { lat: number, lng: number } | null {
  const exif = parseExif(buffer);
  if (!exif || !exif.gps) return null;
  
  return { lat: exif.gps.lat, lng: exif.gps.lon };
}
