export type ImageSource = HTMLImageElement | HTMLCanvasElement;

export function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}

export function fileToArrayBuffer(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

export function drawToCanvas(
  source: ImageSource,
  maxSize = 2048,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; scale: number } {
  const w = 'naturalWidth' in source ? source.naturalWidth : source.width;
  const h = 'naturalHeight' in source ? source.naturalHeight : source.height;
  const scale = Math.min(1, maxSize / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * scale));
  const ch = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, cw, ch);
  return { canvas, ctx, scale };
}

export function blendLayers(
  base: ImageData,
  overlay: ImageData,
  opacity: number,
): ImageData {
  const out = new ImageData(base.width, base.height);
  const o = Math.max(0, Math.min(1, opacity));
  for (let i = 0; i < base.data.length; i += 4) {
    out.data[i] = base.data[i] * (1 - o) + overlay.data[i] * o;
    out.data[i + 1] = base.data[i + 1] * (1 - o) + overlay.data[i + 1] * o;
    out.data[i + 2] = base.data[i + 2] * (1 - o) + overlay.data[i + 2] * o;
    out.data[i + 3] = 255;
  }
  return out;
}

export function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}
