export type QuantizationTable = { id: number; precision: number; data: Uint16Array };
export type HuffmanTable = { id: number; class: number; entries: number[][] };

export type JpegAnalysisResult = {
  error?: string;
  comments: string[];
  quantizationTables: QuantizationTable[];
  huffmanTables: HuffmanTable[];
  symbols: string[];
  qualityGuess?: string;
};

const ZIGZAG = new Uint8Array([
  0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 
  12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 
  35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 
  58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63
]);

const STD_LUMA_DQT = new Uint8Array([
  16, 11, 10, 16,  24,  40,  51,  61,
  12, 12, 14, 19,  26,  58,  60,  55,
  14, 13, 16, 24,  40,  57,  69,  56,
  14, 17, 22, 29,  51,  87,  80,  62,
  18, 22, 37, 56,  68, 109, 103,  77,
  24, 35, 55, 64,  81, 104, 113,  92,
  49, 64, 78, 87, 103, 121, 120, 101,
  72, 92, 95, 98, 112, 100, 103,  99
]);

function guessQuality(tables: QuantizationTable[]): string {
  const t = tables.find(x => x.id === 0);
  if (!t) return "No luminance table found";
  let bestDiff = 1e9, bestQ = 0, exact = false;
  
  for (let q = 1; q <= 100; q++) {
    const scale = q < 50 ? Math.floor(5000 / q) : 200 - q * 2;
    let diff = 0;
    for (let i = 0; i < 64; i++) {
      const stdVal = STD_LUMA_DQT[i];
      const scaled = Math.max(1, Math.min(255, Math.floor((stdVal * scale + 50) / 100)));
      diff += Math.abs(t.data[i] - scaled);
    }
    if (diff === 0) {
      bestQ = q;
      exact = true;
      break;
    }
    if (diff < bestDiff) {
      bestDiff = diff;
      bestQ = q;
    }
  }
  return exact ? `Standard JPEG Table Quality=${bestQ}` : `Approximate Quality=${bestQ}`;
}

export function extractJPEGAnalysis(buffer: ArrayBuffer): JpegAnalysisResult {
  const data = new Uint8Array(buffer);
  const result: JpegAnalysisResult = {
    comments: [],
    quantizationTables: [],
    huffmanTables: [],
    symbols: []
  };
  
  if (data.length < 2 || data[0] !== 0xFF || data[1] !== 0xD8) {
    return { ...result, error: "Not a valid JPEG (Missing SOI)" };
  }
  
  result.symbols.push("SOI");
  let i = 2;
  
  while (i < data.length) {
    if (data[i] !== 0xFF) { i++; continue; }
    const marker = data[i+1];
    if (marker === 0xFF) { i++; continue; }
    if (marker === 0x00) { i += 2; continue; }
    
    i += 2;
    
    if (marker === 0xD9) { result.symbols.push("EOI"); break; }
    if (marker === 0xDA) { result.symbols.push("SOS"); continue; } 
    
    if (i + 1 >= data.length) break;
    const len = (data[i] << 8) | data[i+1];
    
    if (marker === 0xFE) { // COM
      const strBytes = data.subarray(i + 2, i + len);
      result.comments.push(String.fromCharCode(...strBytes));
    } else if (marker === 0xDB) { // DQT
      result.symbols.push("DQT");
      let pos = i + 2;
      const end = i + len;
      while (pos < end) {
        const info = data[pos++];
        const prec = info >> 4;
        const id = info & 0x0F;
        const table = new Uint16Array(64);
        if (prec === 0) {
          for (let k = 0; k < 64; k++) table[ZIGZAG[k]] = data[pos++];
        } else {
          for (let k = 0; k < 64; k++) { table[ZIGZAG[k]] = (data[pos] << 8) | data[pos+1]; pos += 2; }
        }
        result.quantizationTables.push({ id, precision: prec, data: table });
      }
    } else if (marker === 0xC4) { // DHT
      result.symbols.push("DHT");
      let pos = i + 2;
      const end = i + len;
      while (pos < end) {
        const info = data[pos++];
        const tc = info >> 4;
        const id = info & 0x0F;
        const counts = new Uint8Array(16);
        for (let x = 0; x < 16; x++) counts[x] = data[pos++];
        const entries: number[][] = [];
        for (let x = 0; x < 16; x++) {
          const arr: number[] = [];
          for (let k = 0; k < counts[x]; k++) arr.push(data[pos++]);
          entries.push(arr);
        }
        result.huffmanTables.push({ id, class: tc, entries });
      }
    } else if (marker >= 0xE0 && marker <= 0xEF) {
      result.symbols.push(`APP${marker - 0xE0}`);
    } else if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4) {
      result.symbols.push(`SOF${marker - 0xC0}`);
    }
    
    i += len;
  }
  
  if (result.quantizationTables.length > 0) {
    result.qualityGuess = guessQuality(result.quantizationTables);
  }
  
  return result;
}
