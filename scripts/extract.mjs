import fs from 'fs';

const js = fs.readFileSync('vendor/forensically/index.js', 'utf8');

function slice(label, needle, before = 200, after = 3500) {
  const i = js.indexOf(needle);
  if (i < 0) {
    console.log(`\n=== ${label}: NOT FOUND ===`);
    return;
  }
  console.log(`\n=== ${label} @ ${i} ===`);
  console.log(js.slice(Math.max(0, i - before), i + after));
}

slice('clone', 'name="clone-detection"');
slice('noise', 'name="noise-analysis"');
slice('ela', 'name="error-level"');
slice('Ms luminance', 'function Ms(');
slice('levelSweep', 'levelSweep(t,r,s)');
