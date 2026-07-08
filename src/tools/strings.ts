/** Ported from Forensically bundle function Au(). */
export function extractStrings(
  buffer: ArrayBuffer,
  minAlphaNum = 5,
  minOther = 8,
): string[] {
  const bytes = new Uint8Array(buffer);
  const chars = Array.from({ length: 256 }, (_, i) => String.fromCharCode(i));
  const results: string[] = [];
  let run: string[] = [];
  let alphaRun = false;

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b > 31 && b < 128) {
      run.push(chars[b]);
      alphaRun =
        alphaRun &&
        ((b > 47 && b < 58) || (b > 64 && b < 90) || (b > 96 && b < 122));
    } else {
      if (run.length >= minOther || (alphaRun && run.length >= minAlphaNum)) {
        results.push(run.join(''));
      }
      alphaRun = true;
      run = [];
    }
  }
  if (run.length >= minOther || (alphaRun && run.length >= minAlphaNum)) {
    results.push(run.join(''));
  }
  return results;
}
