import { drawToCanvas, type ImageSource } from '../lib/image';
import { PCA } from 'ml-pca';
import { autoContrast, equalizeHistogram } from '../lib/histogram';

export type PCAOptions = {
  input: string;
  mode: string;
  components: number;
  linearize: boolean;
  invert: boolean;
  enhancement: string;
  opacity: number;
};

export const defaultPCAOptions: PCAOptions = {
  input: 'Color',
  mode: 'Component',
  components: 1, 
  linearize: true,
  invert: false,
  enhancement: 'Equalize Histogram',
  opacity: 1.0
};

export function runPCAAnalysis(source: ImageSource, opts: PCAOptions): HTMLCanvasElement {
  const { canvas, ctx } = drawToCanvas(source, 640);
  const src = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { width: w, height: h, data } = src;
  
  const rgbList: number[][] = [];
  const gamma = opts.linearize ? (p: number) => Math.pow(p / 255, 2.2) : (p: number) => p / 255;
  const ungamma = opts.linearize ? (p: number) => Math.pow(p, 1 / 2.2) * 255 : (p: number) => p * 255;
  
  const step = w * h > 1024 * 1024 ? 2 : 1;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      rgbList.push([gamma(data[i]), gamma(data[i+1]), gamma(data[i+2])]);
    }
  }

  const pca = new PCA(rgbList);
  const U = pca.getEigenvectors(); 
  
  const compIdx = Math.max(0, Math.min(2, opts.components - 1));
  const t = [U.get(0, compIdx), U.get(1, compIdx), U.get(2, compIdx)];
  
  const mode = opts.mode;

  const out = new ImageData(w, h);
  let maxProj = 0;

  if (mode === 'Projection') {
    for (let i = 0; i < data.length; i += 4) {
      const s = ungamma(Math.abs(t[0] * gamma(data[i]) + t[1] * gamma(data[i+1]) + t[2] * gamma(data[i+2])));
      if (s > maxProj) maxProj = s;
    }
  }

  for (let i = 0; i < data.length; i += 4) {
    const R = gamma(data[i]);
    const G = gamma(data[i+1]);
    const B = gamma(data[i+2]);
    const s = Math.abs(t[0] * R + t[1] * G + t[2] * B);
    
    if (mode === 'Projection') {
      const val = (ungamma(s) / (maxProj || 1)) * 255;
      out.data[i] = val; out.data[i+1] = val; out.data[i+2] = val;
    } else if (mode === 'Difference') {
      out.data[i] = ungamma(0.5 + (R - t[0]*s) / 2);
      out.data[i+1] = ungamma(0.5 + (G - t[1]*s) / 2);
      out.data[i+2] = ungamma(0.5 + (B - t[2]*s) / 2);
    } else if (mode === 'Distance') {
      const p = R - t[0]*s, u = G - t[1]*s, v = B - t[2]*s;
      const mag = Math.sqrt(p*p + u*u + v*v) / Math.sqrt(3);
      const val = ungamma(mag);
      out.data[i] = val; out.data[i+1] = val; out.data[i+2] = val;
    } else if (mode === 'Component') {
      out.data[i] = ungamma(Math.abs(t[0]*s));
      out.data[i+1] = ungamma(Math.abs(t[1]*s));
      out.data[i+2] = ungamma(Math.abs(t[2]*s));
    }
    out.data[i+3] = 255;
  }

  if (opts.invert) {
    for (let i = 0; i < out.data.length; i += 4) {
      out.data[i] = 255 - out.data[i];
      out.data[i+1] = 255 - out.data[i+1];
      out.data[i+2] = 255 - out.data[i+2];
    }
  }

  if (opts.enhancement === 'Equalize Histogram') {
    equalizeHistogram(out.data, 0);
    equalizeHistogram(out.data, 1);
    equalizeHistogram(out.data, 2);
  } else if (opts.enhancement === 'Stretch Contrast') {
    autoContrast(out.data);
  }

  if (opts.opacity < 1) {
    for (let i = 0; i < out.data.length; i += 4) {
      out.data[i] = data[i] * (1 - opts.opacity) + out.data[i] * opts.opacity;
      out.data[i+1] = data[i+1] * (1 - opts.opacity) + out.data[i+1] * opts.opacity;
      out.data[i+2] = data[i+2] * (1 - opts.opacity) + out.data[i+2] * opts.opacity;
    }
  }

  ctx.putImageData(out, 0, 0);
  return canvas;
}
