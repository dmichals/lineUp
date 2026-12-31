const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const src = html.match(/\/\/ === STATE START ===([\s\S]*?)\/\/ === STATE END ===/)[1];
const { rollSections } = new Function(src + '; return { rollSections };')();
const T0 = 1_700_000_000_000;

test('no roll before gun', () => {
  assert.deepStrictEqual(rollSections(T0, 5, T0 + 299_000), { rolls: 0, startMs: T0 });
});
test('rolls once at gun, next section starts then', () => {
  const r = rollSections(T0, 5, T0 + 300_000);
  assert.strictEqual(r.rolls, 1);
  assert.strictEqual(r.startMs, T0 + 300_000);
});
test('catches up multiple sections after sleep', () => {
  const r = rollSections(T0, 3, T0 + 10 * 60_000 + 30_000);
  assert.strictEqual(r.rolls, 3);
  assert.strictEqual(r.startMs, T0 + 9 * 60_000);
});
test('no start, no roll', () => {
  assert.deepStrictEqual(rollSections(0, 5, T0), { rolls: 0, startMs: 0 });
});
