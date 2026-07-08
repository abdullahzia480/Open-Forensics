import { runCloneDetection, defaultCloneOptions } from './src/tools/clone.js';

const mockSource = {
  width: 500,
  height: 500,
  getContext: () => ({
    getImageData: () => ({
      width: 500, height: 500, data: new Uint8ClampedArray(500 * 500 * 4)
    }),
    putImageData: () => {},
    drawImage: () => {},
    fillRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => {}
  }),
};

global.document = {
  createElement: () => mockSource
} as any;

console.time('clone');
try {
  runCloneDetection(mockSource as any, defaultCloneOptions);
  console.log('Success');
} catch (e) {
  console.error(e);
}
console.timeEnd('clone');
