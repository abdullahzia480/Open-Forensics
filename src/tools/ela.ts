import { blendLayers, clamp255, drawToCanvas, type ImageSource } from '../lib/image';
import { autoContrast, equalizeHistogram } from '../lib/histogram';

export type ElaOptions = {
  jpegQuality: number;
  errorScale: number;
  opacity: number;
  equalize: boolean;
  normalize: boolean;
};

export const defaultElaOptions: ElaOptions = {
  jpegQuality: 0.9,
  errorScale: 20,
  opacity: 0.95,
  equalize: false,
  normalize: false,
};

export async function runEla(source: ImageSource, opts: ElaOptions): Promise<HTMLCanvasElement> {
  const { canvas, ctx } = drawToCanvas(source);
  const original = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const resaved = await resaveJpegAsync(canvas, opts.jpegQuality);
  const diff = diffImages(original, resaved, opts.errorScale);

  if (opts.equalize) {
    equalizeHistogram(diff.data, 0);
    equalizeHistogram(diff.data, 1);
    equalizeHistogram(diff.data, 2);
  }
  if (opts.normalize) {
    autoContrast(diff.data);
  }

  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  out.getContext('2d')!.putImageData(blendLayers(original, diff, opts.opacity), 0, 0);
  return out;
}

function diffImages(a: ImageData, b: ImageData, scale: number): ImageData {
  const out = new ImageData(a.width, a.height);
  for (let i = 0; i < a.data.length; i += 4) {
    out.data[i] = clamp255(Math.abs(a.data[i] - b.data[i]) * scale);
    out.data[i + 1] = clamp255(Math.abs(a.data[i + 1] - b.data[i + 1]) * scale);
    out.data[i + 2] = clamp255(Math.abs(a.data[i + 2] - b.data[i + 2]) * scale);
    out.data[i + 3] = 255;
  }
  return out;
}

async function resaveJpegAsync(canvas: HTMLCanvasElement, quality: number): Promise<ImageData> {
  const url = canvas.toDataURL('image/jpeg', quality);
  const img = await loadDataUrl(url);
  const tmp = document.createElement('canvas');
  tmp.width = canvas.width;
  tmp.height = canvas.height;
  const ctx = tmp.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, tmp.width, tmp.height);
}

function loadDataUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('JPEG reload failed'));
    img.src = url;
  });
}
