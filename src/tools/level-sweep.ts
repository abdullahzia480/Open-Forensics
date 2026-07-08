import { clamp255, drawToCanvas, type ImageSource } from '../lib/image';

export type LevelSweepOptions = {
  sweepPosition: number;
  sweepWidth: number;
  opacity: number;
};

export const defaultLevelSweepOptions: LevelSweepOptions = {
  sweepPosition: 1,
  sweepWidth: 32,
  opacity: 0.95,
};

/** Ported from Forensically Pu.levelSweep — applies contrast stretch around sweep band. */
export function runLevelSweep(source: ImageSource, opts: LevelSweepOptions): HTMLCanvasElement {
  const { canvas, ctx } = drawToCanvas(source);
  const src = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { sweepPosition: r, sweepWidth: s } = opts;
  const out = new ImageData(src.width, src.height);
  const y = r * (255 - s);
  const w = 256 / s;

  for (let i = 0; i < src.data.length; i += 4) {
    out.data[i] = clamp255((src.data[i] - y) * w);
    out.data[i + 1] = clamp255((src.data[i + 1] - y) * w);
    out.data[i + 2] = clamp255((src.data[i + 2] - y) * w);
    out.data[i + 3] = 255;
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
  result.width = canvas.width;
  result.height = canvas.height;
  result.getContext('2d')!.putImageData(out, 0, 0);
  return result;
}
