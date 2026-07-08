import { blendLayers, drawToCanvas, type ImageSource } from '../lib/image';
import { equalizeHistogram } from '../lib/histogram';

export type NoiseOptions = {
  amplitude: number;
  equalize: boolean;
  opacity: number;
};

export const defaultNoiseOptions: NoiseOptions = {
  amplitude: 1,
  equalize: true,
  opacity: 0.95,
};

function setAlpha255(data: Uint8ClampedArray): void {
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
}

/** Separable 3-tap median (Forensically Dn). */
function medianPass(
  src: Uint8ClampedArray,
  dst: Uint8ClampedArray,
  start: number,
  step: number,
  span: number,
): void {
  const end = start + span - step;
  const last = start + span - step;
  dst[start] = src[start];
  dst[last] = src[last];
  for (let i = start + step; i < end; i += step) {
    const a = src[i - step];
    const b = src[i];
    const c = src[i + step];
    const max = Math.max(Math.max(a, b), c);
    const min = Math.min(Math.min(a, b), c);
    dst[i] = (a ^ b ^ c ^ max ^ min) & 255;
  }
}

/** Inverted separable median filter — ported from Forensically xu.getFilteredData. */
export function runNoiseAnalysis(source: ImageSource, opts: NoiseOptions): HTMLCanvasElement {
  const { canvas, ctx } = drawToCanvas(source);
  const src = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const w = src.width;
  const h = src.height;
  const m = src.data;

  const row = ctx.createImageData(w, h);
  const out = ctx.createImageData(w, h);
  setAlpha255(row.data);
  setAlpha255(out.data);

  let current = m;
  let next = row.data;
  const passes = 1;

  for (let pass = 0; pass < passes; pass++) {
    for (let y = 0; y < h; y++) {
      const rowStart = y * w * 4;
      medianPass(current, next, rowStart, 4, w * 4);
      medianPass(current, next, rowStart + 1, 4, w * 4);
      medianPass(current, next, rowStart + 2, 4, w * 4);
    }
    const tmp = ctx.createImageData(w, h);
    setAlpha255(tmp.data);
    for (let x = 0; x < w; x++) {
      const colStart = x * 4;
      medianPass(next, tmp.data, colStart, w * 4, h * w * 4);
      medianPass(next, tmp.data, colStart + 1, w * 4, h * w * 4);
      medianPass(next, tmp.data, colStart + 2, w * 4, h * w * 4);
    }
    current = tmp.data;
  }

  const filtered = current;
  for (let i = 0; i < filtered.length; i += 4) {
    out.data[i] = Math.abs(m[i] - filtered[i]);
    out.data[i + 1] = Math.abs(m[i + 1] - filtered[i + 1]);
    out.data[i + 2] = Math.abs(m[i + 2] - filtered[i + 2]);
    out.data[i + 3] = 255;
  }

  if (opts.amplitude !== 1) {
    for (let i = 0; i < out.data.length; i += 4) {
      out.data[i] *= opts.amplitude;
      out.data[i + 1] *= opts.amplitude;
      out.data[i + 2] *= opts.amplitude;
    }
  }

  if (opts.equalize) {
    equalizeHistogram(out.data, 0);
    equalizeHistogram(out.data, 1);
    equalizeHistogram(out.data, 2);
  }

  const result = document.createElement('canvas');
  result.width = w;
  result.height = h;
  result.getContext('2d')!.putImageData(blendLayers(src, out, opts.opacity), 0, 0);
  return result;
}
