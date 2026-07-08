import exifParser from 'exif-parser';

export type ExifResult = {
  tags: Record<string, unknown>;
  imageSize?: { width: number; height: number };
  hasThumbnail: boolean;
  gps?: { lat: number; lon: number };
};

export function parseExif(buffer: ArrayBuffer): ExifResult | null {
  try {
    const parser = exifParser.create(buffer);
    parser.enableTagNames(true);
    parser.enableImageSize(true);
    const result = parser.parse();
    const tags = (result.tags ?? {}) as Record<string, unknown>;
    const gps =
      tags.GPSLatitude != null && tags.GPSLongitude != null
        ? { lat: Number(tags.GPSLatitude), lon: Number(tags.GPSLongitude) }
        : undefined;
    return {
      tags,
      imageSize: result.getImageSize?.(),
      hasThumbnail: Boolean(result.hasThumbnail?.()),
      gps,
    };
  } catch {
    return null;
  }
}

export function formatExifHtml(exif: ExifResult): string {
  const rows = Object.entries(exif.tags)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([k, v]) =>
        `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(String(v))}</td></tr>`,
    )
    .join('');
  return `<table class="meta-table">${rows}</table>`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
