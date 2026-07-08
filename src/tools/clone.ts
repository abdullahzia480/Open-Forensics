import { drawToCanvas, type ImageSource } from '../lib/image';

export type CloneOptions = {
  minSimilarity: number;
  minDetail: number;
  minClusterSize: number;
  blockSize: number;
  maxImageSize: number;
  showQuantized: boolean;
};

export const defaultCloneOptions: CloneOptions = {
  minSimilarity: 0.1,
  minDetail: 0.01,
  minClusterSize: 8,
  blockSize: 4, 
  maxImageSize: 1024,
  showQuantized: false,
};

function extractBlock(gray: Float32Array, w: number, x: number, y: number, size: number, out: Float32Array) {
  for (let by = 0; by < size; by++) {
    for (let bx = 0; bx < size; bx++) {
      out[by * size + bx] = gray[(y + by) * w + (x + bx)];
    }
  }
}

function haar1D(n: Float32Array, f: Float32Array, stride: number, offset: number, len: number) {
  const half = len / 2;
  for (let i = 0; i < half; i++) {
    const a = n[i * 2 * stride + offset];
    const b = n[(i * 2 + 1) * stride + offset];
    f[i * stride + offset] = (a + b) / 2;
    f[(half + i) * stride + offset] = (a - b) / 2;
  }
}

function haar2D(block: Float32Array, temp: Float32Array, size: number) {
  for (let len = size; len > 1; len >>= 1) {
    for (let y = 0; y < len; y++) {
      haar1D(block, temp, 1, y * size, len);
    }
    for (let x = 0; x < len; x++) {
      haar1D(temp, block, size, x, len);
    }
  }
}

function quantizeHaar(n: Float32Array, size: number, q: number) {
  for (let c = 0; c < size; c++) {
    for (let l = 0; l < size; l++) {
      const t = c * size + l;
      if (l > size >> 2 || c > size >> 2) {
        if (n[t] < 10) n[t] = 0;
        else n[t] = Math.round(n[t] * q) / q;
      } else {
        n[t] = Math.round(n[t] * q) / q;
      }
    }
  }
}

function blockHighFreqDetail(n: Float32Array, size: number) {
  let sum = 0;
  let count = 0;
  for (let c = 0; c < size; c++) {
    for (let l = 0; l < size; l++) {
      if (l > size >> 3 || c > size >> 3) {
        const val = n[c * size + l];
        sum += val * val;
        count++;
      }
    }
  }
  return Math.sqrt(sum / count);
}

export async function runCloneDetection(source: ImageSource, opts: CloneOptions, signal?: AbortSignal): Promise<HTMLCanvasElement | null> {
  const { canvas, ctx } = drawToCanvas(source, opts.maxImageSize);
  const src = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { width: w, height: h, data } = src;
  
  const gray = new Float32Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = data[i] * 0.2126 + data[i+1] * 0.7152 + data[i+2] * 0.0722;
  }

  const bs = 1 << opts.blockSize; 
  const map: Record<string, [number, number][]> = {};
  const q = opts.minSimilarity;

  const block = new Float32Array(bs * bs);
  const temp = new Float32Array(bs * bs);

  for (let y = 0; y <= h - bs; y++) {
    if (signal?.aborted) return null;
    if (y % 16 === 0) await new Promise(r => setTimeout(r, 0));
    for (let x = 0; x <= w - bs; x++) {
      extractBlock(gray, w, x, y, bs, block);
      
      haar2D(block, temp, bs);
      quantizeHaar(block, bs, q);
      
      const detail = blockHighFreqDetail(block, bs);
      if (detail >= opts.minDetail) {
        const key = block.join(',');
        if (map[key]) map[key].push([x, y]);
        else map[key] = [[x, y]];
      }
    }
  }

  const keys = Object.keys(map);
  const clusterMap: Record<string, number> = {};

  for (const k of keys) {
    const list = map[k];
    if (list.length > 4) list.length = 4;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        if (!(dx * dx + dy * dy < 8 && opts.minClusterSize > 1)) {
          const clusterKey = `${Math.round(dx / 2)},${Math.round(dy / 2)},${Math.round(a[0] / 8)},${Math.round(a[1] / 8)}`;
          clusterMap[clusterKey] = (clusterMap[clusterKey] || 0) + 1;
        }
      }
    }
  }

  const matches: [[number, number], [number, number]][] = [];
  for (const k of keys) {
    const list = map[k];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const clusterKey = `${Math.round(dx / 2)},${Math.round(dy / 2)},${Math.round(a[0] / 8)},${Math.round(a[1] / 8)}`;
        if (clusterMap[clusterKey] > opts.minClusterSize) {
          matches.push([a, b]);
        }
      }
    }
  }

  if (opts.showQuantized) {
    const qData = ctx.createImageData(w, h);
    for (let i = 0; i < qData.data.length; i += 4) {
      qData.data[i+3] = 255;
    }
    
    for (let y = 0; y <= h - bs; y++) {
      if (signal?.aborted) return null;
      if (y % 16 === 0) await new Promise(r => setTimeout(r, 0));
      for (let x = 0; x <= w - bs; x++) {
        extractBlock(gray, w, x, y, bs, block);
        haar2D(block, temp, bs);
        quantizeHaar(block, bs, q);
        
        let qVal = 0;
        for(let i=0; i<block.length; i++) qVal += Math.abs(block[i]);
        qVal = Math.min(255, qVal / block.length);

        const idx = (y * w + x) * 4;
        qData.data[idx] = qVal;
        qData.data[idx+1] = qVal;
        qData.data[idx+2] = qVal;
      }
    }
    ctx.putImageData(qData, 0, 0);
    return canvas;
  }

  // 1. Draw the original image
  ctx.putImageData(src, 0, 0);

  // 2. Darken the image (source-over)
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(0, 0, w, h);
  
  // 3. Draw the bright clone highlights (lighter)
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = "rgba(5, 5, 25, 0.25)";
  ctx.strokeStyle = "rgba(255, 5, 25, 0.25)";
  ctx.lineWidth = 1;

  for (const [a, b] of matches) {
    ctx.beginPath();
    ctx.moveTo(a[0] + bs / 2, a[1] + bs / 2);
    ctx.lineTo(b[0] + bs / 2, b[1] + bs / 2);
    ctx.stroke();
    
    ctx.fillRect(a[0], a[1], bs, bs);
    ctx.fillRect(b[0], b[1], bs, bs);
  }

  return canvas;
}
