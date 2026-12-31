const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const src = html.match(/\/\/ === COMPASS START ===([\s\S]*?)\/\/ === COMPASS END ===/)[1];
const { meanHeading } = new Function(src + '; return { meanHeading };')();

test('mean of steady headings', () => {
  assert.ok(Math.abs(meanHeading([90, 92, 88]) - 90) < 0.01);
});
test('wraps across north', () => {
  const m = meanHeading([359, 1, 0]);
  assert.ok(m < 1 || m > 359);
});
test('empty/opposing returns null or a heading', () => {
  assert.strictEqual(meanHeading([]), null);
});
