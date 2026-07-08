import {
  drawToCanvas,
  fileToArrayBuffer,
  loadImageFile,
  type ImageSource,
} from './lib/image';
import { runCloneDetection, defaultCloneOptions, type CloneOptions } from './tools/clone';
import { runEla, defaultElaOptions, type ElaOptions } from './tools/ela';
import { runNoiseAnalysis, defaultNoiseOptions, type NoiseOptions } from './tools/noise';
import { runLevelSweep, defaultLevelSweepOptions, type LevelSweepOptions } from './tools/level-sweep';
import {
  runLuminanceGradient,
  defaultLuminanceGradientOptions,
  type LuminanceGradientOptions,
} from './tools/luminance-gradient';
import { extractStrings } from './tools/strings';
import { formatExifHtml, parseExif } from './tools/metadata';
import { runPCAAnalysis, defaultPCAOptions, type PCAOptions } from './tools/pca';
import { extractJPEGAnalysis } from './tools/jpeg';
import { extractGeo } from './tools/geo';
import { extractThumbnail } from './tools/thumbnail';

type ToolId =
  | 'original'
  | 'ela'
  | 'clone'
  | 'noise'
  | 'level-sweep'
  | 'luminance'
  | 'pca'
  | 'jpeg'
  | 'thumbnail'
  | 'geo'
  | 'metadata'
  | 'strings';

const tools: { id: ToolId; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'ela', label: 'Error Level Analysis' },
  { id: 'clone', label: 'Clone Detection' },
  { id: 'noise', label: 'Noise Analysis' },
  { id: 'level-sweep', label: 'Level Sweep' },
  { id: 'luminance', label: 'Luminance Gradient' },
  { id: 'pca', label: 'PCA Analysis' },
  { id: 'jpeg', label: 'JPEG Analysis' },
  { id: 'thumbnail', label: 'Thumbnail Extraction' },
  { id: 'geo', label: 'Geo Tags' },
  { id: 'metadata', label: 'Meta Data' },
  { id: 'strings', label: 'String Extraction' },
];

let image: HTMLImageElement | null = null;
let buffer: ArrayBuffer | null = null;
let activeTool: ToolId = 'original';

const elaOpts: ElaOptions = { ...defaultElaOptions };
const cloneOpts: CloneOptions = { ...defaultCloneOptions };
const noiseOpts: NoiseOptions = { ...defaultNoiseOptions };
const sweepOpts: LevelSweepOptions = { ...defaultLevelSweepOptions };
const lumOpts: LuminanceGradientOptions = { ...defaultLuminanceGradientOptions };
const pcaOpts: PCAOptions = { ...defaultPCAOptions };
const thumbOpts = { showDiff: false, opacity: 1.0 };

const canvas = document.getElementById('view-canvas') as HTMLCanvasElement;
const emptyState = document.getElementById('empty-state')!;
const toolList = document.getElementById('tool-list')!;
const controls = document.getElementById('controls')!;
const textPanel = document.getElementById('text-panel')!;
const fileInput = document.getElementById('file-input') as HTMLInputElement;

for (const t of tools) {
  const btn = document.createElement('button');
  btn.className = 'tool-btn' + (t.id === activeTool ? ' active' : '');
  btn.textContent = t.label;
  btn.onclick = () => {
    activeTool = t.id;
    document.querySelectorAll('.tool-btn').forEach((el) => el.classList.remove('active'));
    btn.classList.add('active');
    void render();
  };
  toolList.appendChild(btn);
}

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  image = await loadImageFile(file);
  buffer = await fileToArrayBuffer(file);
  emptyState.style.display = 'none';
  await render();
});

canvas.addEventListener(
  'wheel',
  (e) => {
    if (activeTool !== 'level-sweep' || !image) return;
    e.preventDefault();
    const delta = e.deltaY > 0 || e.deltaX > 0 ? -1 : 1;
    sweepOpts.sweepPosition = Math.max(
      0,
      Math.min(1, sweepOpts.sweepPosition - (sweepOpts.sweepWidth / 256) * 0.5 * delta),
    );
    void render();
  },
  { passive: false },
);

function slider(
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onChange: (v: number) => void,
): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'control';
  const valId = `val-${label.replace(/\W/g, '')}`;
  wrap.innerHTML = `<label for="${valId}">${label} <span id="${valId}">${value.toFixed(2)}</span></label>`;
  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  
  const updateVal = () => {
    const v = Number(input.value);
    (document.getElementById(valId) as HTMLElement).textContent = v.toFixed(2);
    onChange(v);
  };
  
  input.oninput = updateVal;
  input.onchange = () => {
    updateVal();
    void render();
  };
  wrap.appendChild(input);
  return wrap;
}

function checkbox(label: string, checked: boolean, onChange: (v: boolean) => void): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'control checkbox-control';
  const id = `cb-${label.replace(/\W/g, '')}`;
  wrap.innerHTML = `<input type="checkbox" id="${id}" ${checked ? 'checked' : ''} /> <label for="${id}">${label}</label>`;
  const input = wrap.querySelector('input')!;
  input.onchange = () => {
    onChange(input.checked);
    void render();
  };
  return wrap;
  return wrap;
}

function dropdown(label: string, options: string[], value: string, onChange: (v: string) => void): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'control select-control';
  const id = `sel-${label.replace(/\W/g, '')}`;
  
  const lbl = document.createElement('label');
  lbl.htmlFor = id;
  lbl.textContent = label;
  
  const select = document.createElement('select');
  select.id = id;
  for (const opt of options) {
    const el = document.createElement('option');
    el.value = opt;
    el.textContent = opt;
    if (opt === value) el.selected = true;
    select.appendChild(el);
  }
  
  select.onchange = () => {
    onChange(select.value);
    void render();
  };
  
  wrap.appendChild(lbl);
  wrap.appendChild(select);
  return wrap;
}

let currentControlsTool: ToolId | null = null;

function buildControls() {
  if (currentControlsTool === activeTool) return;
  currentControlsTool = activeTool;

  controls.innerHTML = '';
  textPanel.classList.add('hidden');
  textPanel.innerHTML = '';

  if (!image) return;

  if (activeTool === 'ela') {
    controls.append(
      slider('JPEG Quality', 0, 1, 0.01, elaOpts.jpegQuality, (v) => (elaOpts.jpegQuality = v)),
      slider('Error Scale', 1, 100, 1, elaOpts.errorScale, (v) => (elaOpts.errorScale = v)),
      checkbox('Equalize Histogram', elaOpts.equalize, (v) => (elaOpts.equalize = v)),
      checkbox('Normalize', elaOpts.normalize, (v) => (elaOpts.normalize = v)),
      slider('Opacity', 0, 1, 0.01, elaOpts.opacity, (v) => (elaOpts.opacity = v)),
    );
  } else if (activeTool === 'clone') {
    controls.append(
      slider('Min Similarity', 0.01, 0.5, 0.01, cloneOpts.minSimilarity, (v) => (cloneOpts.minSimilarity = v)),
      slider('Min Detail', 0, 0.2, 0.005, cloneOpts.minDetail, (v) => (cloneOpts.minDetail = v)),
      slider('Min Cluster', 1, 16, 1, cloneOpts.minClusterSize, (v) => (cloneOpts.minClusterSize = v)),
      slider('Block Size', 1, 5, 1, cloneOpts.blockSize, (v) => (cloneOpts.blockSize = v)),
      slider('Max Image Size', 128, 2048, 128, cloneOpts.maxImageSize, (v) => (cloneOpts.maxImageSize = v)),
      checkbox('Show Quantized', cloneOpts.showQuantized, (v) => (cloneOpts.showQuantized = v)),
    );
  } else if (activeTool === 'noise') {
    controls.append(
      slider('Amplitude', 1, 100, 1, noiseOpts.amplitude, (v) => (noiseOpts.amplitude = v)),
      checkbox('Equalize Histogram', noiseOpts.equalize, (v) => (noiseOpts.equalize = v)),
      slider('Opacity', 0, 1, 0.01, noiseOpts.opacity, (v) => (noiseOpts.opacity = v)),
    );
  } else if (activeTool === 'level-sweep') {
    controls.append(
      slider('Sweep', 0, 1, 0.01, sweepOpts.sweepPosition, (v) => (sweepOpts.sweepPosition = v)),
      slider('Width', 8, 128, 1, sweepOpts.sweepWidth, (v) => (sweepOpts.sweepWidth = v)),
      slider('Opacity', 0, 1, 0.01, sweepOpts.opacity, (v) => (sweepOpts.opacity = v)),
    );
  } else if (activeTool === 'luminance') {
    controls.append(
      checkbox('Equalize Histogram', lumOpts.equalize, (v) => (lumOpts.equalize = v)),
      checkbox('Normalize', lumOpts.normalize, (v) => (lumOpts.normalize = v)),
      slider('Intensity', 1, 16, 0.1, lumOpts.intensity, (v) => (lumOpts.intensity = v)),
      slider('Opacity', 0, 1, 0.01, lumOpts.opacity, (v) => (lumOpts.opacity = v)),
    );
  } else if (activeTool === 'pca') {
    controls.append(
      dropdown('Input', ['Color', 'Luminance Gradient'], pcaOpts.input, (v) => (pcaOpts.input = v)),
      dropdown('Mode', ['Projection', 'Difference', 'Distance', 'Component'], pcaOpts.mode, (v) => (pcaOpts.mode = v)),
      slider('Component', 1, 3, 1, pcaOpts.components, (v) => (pcaOpts.components = v)),
      checkbox('Linearize', pcaOpts.linearize, (v) => (pcaOpts.linearize = v)),
      checkbox('Invert', pcaOpts.invert, (v) => (pcaOpts.invert = v)),
      dropdown('Enhancement', ['None', 'Equalize Histogram', 'Stretch Contrast'], pcaOpts.enhancement, (v) => (pcaOpts.enhancement = v)),
      slider('Opacity', 0, 1, 0.01, pcaOpts.opacity, (v) => (pcaOpts.opacity = v)),
    );
  } else if (activeTool === 'thumbnail') {
    controls.append(
      checkbox('Show Differences', thumbOpts.showDiff, (v) => (thumbOpts.showDiff = v)),
      slider('Opacity', 0, 1, 0.01, thumbOpts.opacity, (v) => (thumbOpts.opacity = v)),
    );
  }

  if (controls.childElementCount === 0) {
    controls.style.display = 'none';
  } else {
    controls.style.display = '';
  }

  const canvasWrap = document.querySelector('.canvas-wrap') as HTMLElement;
  const viewCanvas = document.getElementById('view-canvas') as HTMLElement;
  if (canvasWrap && viewCanvas) {
    if (activeTool === 'original') {
      canvasWrap.style.maxHeight = '85vh';
      viewCanvas.style.maxHeight = '85vh';
    } else {
      canvasWrap.style.maxHeight = '';
      viewCanvas.style.maxHeight = '';
    }
  }
}

let currentAbortController: AbortController | null = null;

async function render() {
  buildControls();
  if (!image) return;

  if (currentAbortController) {
    currentAbortController.abort();
  }
  currentAbortController = new AbortController();
  const signal = currentAbortController.signal;

  canvas.style.opacity = '0.5';
  let resultCanvas: HTMLCanvasElement | null = null;
  const src: ImageSource = image;

  try {
    if (activeTool === 'original') {
      const { canvas: c } = drawToCanvas(src);
      resultCanvas = c;
    } else if (activeTool === 'ela') {
      resultCanvas = await runEla(src, elaOpts);
    } else if (activeTool === 'clone') {
      resultCanvas = await runCloneDetection(src, cloneOpts, signal);
    } else if (activeTool === 'noise') {
      resultCanvas = runNoiseAnalysis(src, noiseOpts);
    } else if (activeTool === 'level-sweep') {
      resultCanvas = runLevelSweep(src, sweepOpts);
    } else if (activeTool === 'luminance') {
      resultCanvas = runLuminanceGradient(src, lumOpts);
    } else if (activeTool === 'pca') {
      let pcaSrc: ImageSource = src;
      if (pcaOpts.input === 'Luminance Gradient') {
        pcaSrc = runLuminanceGradient(src, lumOpts) as unknown as ImageSource;
      }
      resultCanvas = await runPCAAnalysis(pcaSrc, pcaOpts);
    } else if (activeTool === 'jpeg') {
      textPanel.classList.remove('hidden');
      if (buffer) {
        const info = extractJPEGAnalysis(buffer);
        if (info.error) {
           textPanel.innerHTML = `<div style="font-size: 1.2rem; font-weight: bold; padding: 1rem; color: #ff5555;">No information found (${escapeHtml(info.error)})</div>`;
        } else {
           let html = '';
           
           html += `<h2>Comments</h2>`;
           if (info.comments.length === 0) html += `<p>No JPEG comment found</p>`;
           else info.comments.forEach(c => html += `<p>${escapeHtml(c)}</p>`);
           
           if (info.quantizationTables.length > 0) {
             html += `<h2>Quantization Tables</h2>`;
             if (info.qualityGuess) html += `<div>${escapeHtml(info.qualityGuess)}</div>`;
             
             for (const t of info.quantizationTables) {
               html += `<h3>Table ${t.id} (${t.precision === 0 ? '8 bit' : '16 bit'})</h3>`;
               html += `<table style="border-collapse: collapse; margin-bottom: 1rem;">`;
               for (let y = 0; y < 8; y++) {
                 html += `<tr>`;
                 for (let x = 0; x < 8; x++) {
                   const val = t.data[y * 8 + x];
                   const hue = Math.floor((Math.log(Math.max(1, val)) / Math.log(128)) * 180 + 120);
                   html += `<td style="border: 1px solid #fff; padding: 10px 14px; text-align: center; color: white; font-weight: bold; background-color: hsl(${hue}, 80%, 50%);">${val}</td>`;
                 }
                 html += `</tr>`;
               }
               html += `</table>`;
             }
           }
           
           if (info.huffmanTables.length > 0) {
             html += `<h2>Huffman Tables</h2>`;
             for (const t of info.huffmanTables) {
               html += `<h3>Table ${t.id} (${t.class === 0 ? 'DC' : 'AC'})</h3>`;
               html += `<table style="border-collapse: collapse; margin-bottom: 1rem;">`;
               for (const entries of t.entries) {
                 if (entries.length > 0) {
                   html += `<tr>`;
                   for (const v of entries) {
                     html += `<td style="border: 1px solid #444; padding: 4px 8px;">${v.toString(16)}</td>`;
                   }
                   html += `</tr>`;
                 }
               }
               html += `</table>`;
             }
           }
           
           if (info.symbols.length > 0) {
             html += `<h2>Structure</h2><ol>`;
             for (const s of info.symbols) html += `<li>${escapeHtml(s)}</li>`;
             html += `</ol>`;
           }
           
           textPanel.innerHTML = html;
        }
      }
      const { canvas: c } = drawToCanvas(src);
      resultCanvas = c;
    } else if (activeTool === 'thumbnail') {
      const thumbUrl = buffer ? extractThumbnail(buffer) : null;
      if (thumbUrl) {
        const img = new Image();
        img.onload = () => {
          if (thumbOpts.showDiff) {
            canvas.width = src.width;
            canvas.height = src.height;
            const ctx = canvas.getContext('2d')!;
            const { canvas: sc } = drawToCanvas(src);
            ctx.drawImage(sc, 0, 0);
            ctx.globalCompositeOperation = 'difference';
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          } else {
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d')!;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
          }
          canvas.style.opacity = thumbOpts.opacity.toString();
        };
        img.src = thumbUrl;
      } else {
        canvas.width = src.width;
        const { canvas: c } = drawToCanvas(src);
        resultCanvas = c;
        textPanel.classList.remove('hidden');
        textPanel.innerHTML = '<div style="font-size: 1.2rem; font-weight: bold; padding: 1rem; color: #ff5555;">No information found (No thumbnail found in image metadata)</div>';
      }
    } else if (activeTool === 'geo') {
      textPanel.classList.remove('hidden');
      if (buffer) {
        const geo = extractGeo(buffer);
        if (geo) {
          textPanel.innerHTML = `<p><b>Lat:</b> ${geo.lat}<br/><b>Lng:</b> ${geo.lng}</p><a href="https://www.google.com/maps/search/?api=1&query=${geo.lat},${geo.lng}" target="_blank">View on Google Maps</a>`;
        } else {
          textPanel.innerHTML = '<div style="font-size: 1.2rem; font-weight: bold; padding: 1rem; color: #ff5555;">No information found (No Geo Tags found in image metadata)</div>';
        }
      }
      const { canvas: c } = drawToCanvas(src);
      resultCanvas = c;
    } else if (activeTool === 'metadata') {
      textPanel.classList.remove('hidden');
      if (buffer) {
        const exif = parseExif(buffer);
        textPanel.innerHTML = (exif && Object.keys(exif.tags).length > 0)
          ? formatExifHtml(exif)
          : '<div style="font-size: 1.2rem; font-weight: bold; padding: 1rem; color: #ff5555;">No information found (No EXIF metadata found)</div>';
      }
      const { canvas: c } = drawToCanvas(src);
      resultCanvas = c;
    } else if (activeTool === 'strings') {
      textPanel.classList.remove('hidden');
      if (buffer) {
        const strings = extractStrings(buffer);
        textPanel.innerHTML =
          strings.length > 0
            ? `<ul class="strings-list">${strings.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
            : '<div style="font-size: 1.2rem; font-weight: bold; padding: 1rem; color: #ff5555;">No information found (No strings found)</div>';
      }
      const { canvas: c } = drawToCanvas(src);
      resultCanvas = c;
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') return;
    textPanel.classList.remove('hidden');
    textPanel.innerHTML = `<p style="color:#ff8a8a">${escapeHtml(String(err))}</p>`;
  }

  if (signal.aborted) return;
  canvas.style.opacity = '1';

  if (resultCanvas) {
    canvas.width = resultCanvas.width;
    canvas.height = resultCanvas.height;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(resultCanvas, 0, 0);
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// --- Theme Toggle Logic ---
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  const savedTheme = localStorage.getItem('theme');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme === 'dark' || (!savedTheme && systemDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    }
  });
}
