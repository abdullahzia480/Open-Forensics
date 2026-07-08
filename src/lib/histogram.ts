import { clamp255 } from './image';

export function equalizeHistogram(data: Uint8ClampedArray, channel: 0 | 1 | 2, step = 4): void {
  const hist = new Uint32Array(256);
  for (let i = channel; i < data.length; i += step) hist[data[i]]++;
  const cdf = new Uint32Array(256);
  cdf[0] = hist[0];
  for (let i = 1; i < 256; i++) cdf[i] = cdf[i - 1] + hist[i];
  const first = cdf.find((v) => v > 0) ?? 0;
  const total = data.length / step;
  for (let i = channel; i < data.length; i += step) {
    const v = data[i];
    data[i] = clamp255(((cdf[v] - first) / (total - first)) * 255);
  }
}

export function autoContrast(data: Uint8ClampedArray): void {
  for (const ch of [0, 1, 2] as const) {
    let min = 255;
    let max = 0;
    for (let i = ch; i < data.length; i += 4) {
      min = Math.min(min, data[i]);
      max = Math.max(max, data[i]);
    }
    if (max <= min) continue;
    const scale = 255 / (max - min);
    for (let i = ch; i < data.length; i += 4) {
      data[i] = clamp255((data[i] - min) * scale);
    }
  }
}

export function stretchContrast(imageData: ImageData): void {
  autoContrast(imageData.data);
}
