import fs from 'fs';

const js = fs.readFileSync('vendor/forensically/index.js', 'utf8');
const keys = [
  'name="clone',
  'name="error',
  'name="noise',
  'name="magnifier',
  'name="meta',
  'name="string',
  'function Au',
  'function Ms',
  'class Pu ',
  'Haar',
  'toDataURL',
  'median',
];
for (const k of keys) {
  const i = js.indexOf(k);
  console.log('\n===', k, 'at', i, '===');
  if (i >= 0) console.log(js.slice(Math.max(0, i - 120), i + 800));
}
