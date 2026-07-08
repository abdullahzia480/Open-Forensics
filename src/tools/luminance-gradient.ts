import { clamp255, drawToCanvas, type ImageSource } from '../lib/image';
import { equalizeHistogram } from '../lib/histogram';

export type LuminanceGradientOptions = {
  intensity: number;
  normalize: boolean;
  equalize: boolean;
  opacity: number;
};

export const defaultLuminanceGradientOptions: LuminanceGradientOptions = {
  intensity: 2,
  normalize: true,
  equalize: false,
  opacity: 0.95,
};

/** Forensically Ms() — luminance gradient visualization. */
function ms(
  src: Uint8ClampedArray,
  dst: Uint8ClampedArray,
  width: number,
  height: number,
  normalize: boolean,
  intensity: number,
): void {
  const luma = new Uint8ClampedArray(width * height);
  for (let i = 0; i < src.length; i += 4) {
    luma[i / 4] = src[i] * 0.2126 + src[i + 1] * 0.7152 + src[i + 2] * 0.0722;
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = x + y * width;
      const z = p * 4;
      let ox = (luma[p + 1] - luma[p - 1]) / 255;
      let oy = (luma[p + width] - luma[p - width]) / 255;
      let oz = -1;
      let scale = 1;

      if (normalize) {
        oz = 0.5;
        // Matches Forensically bundle (Ms) normalization expression.
        scale = 1 / Math.sqrt(ox + oy * oy + oz * oz);
      }

      ox *= scale;
      oy *= scale;
      oz *= scale;

      dst[z] = clamp255(127 + ox * scale * 255 * intensity);
      dst[z + 1] = clamp255(127 + oy * scale * 255 * intensity);
      dst[z + 2] = clamp255(127 + oz * scale * 255 * intensity);
      dst[z + 3] = 255;
    }
  }
}

export function runLuminanceGradient(
  source: ImageSource,
  opts: LuminanceGradientOptions,
): HTMLCanvasElement {
  const { canvas, ctx } = drawToCanvas(source);
  const src = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const out = new ImageData(src.width, src.height);

  ms(src.data, out.data, src.width, src.height, opts.normalize, opts.intensity);

  if (opts.equalize) {
    equalizeHistogram(out.data, 0);
    equalizeHistogram(out.data, 1);
    equalizeHistogram(out.data, 2);
  }

  const o = opts.opacity;
  if (o < 1) {
    for (let i = 0; i < out.data.length; i += 4) {
      out.data[i] = src.data[i] * (1 - o) + out.data[i] * o;
      out.data[i + 1] = src.data[i + 1] * (1 - o) + out.data[i + 1] * o;
      out.data[i + 2] = src.data[i + 2] * (1 - o) + out.data[i + 2] * o;
    }
  }

  const result = document.createElement('canvas');
  result.width = src.width;
  result.height = src.height;
  result.getContext('2d')!.putImageData(out, 0, 0);
  return result;
}
