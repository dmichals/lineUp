const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const start = html.indexOf('// === GPSFIX START ===');
const end = html.indexOf('// === GPSFIX END ===');
assert.ok(start >= 0 && end > start, 'gpsfix markers present');
const { averageFixes, markQuality } = new Function(
  html.slice(start, end) + '\nreturn { averageFixes, markQuality };')();

test('single fix passes through', () => {
  const m = averageFixes([{ lat: 43, lon: -87, acc: 8 }]);
  assert.strictEqual(m.lat, 43); assert.strictEqual(m.acc, 8); assert.strictEqual(m.n, 1);
});
test('accurate fixes outweigh poor ones', () => {
  const m = averageFixes([{ lat: 43.0000, lon: -87, acc: 5 },
                          { lat: 43.0010, lon: -87, acc: 50 }]);
  assert.ok(Math.abs(m.lat - 43.0000) < 0.0001, 'weighted toward good fix: ' + m.lat);
});
test('averaging improves reported accuracy', () => {
  const fixes = Array.from({ length: 4 }, () => ({ lat: 43, lon: -87, acc: 10 }));
  assert.strictEqual(averageFixes(fixes).acc, 5);
});
test('quality bands', () => {
  assert.strictEqual(markQuality(5), 'good');
  assert.strictEqual(markQuality(15), 'fair');
  assert.strictEqual(markQuality(30), 'poor');
});
test('no fixes -> null', () => assert.strictEqual(averageFixes([]), null));
