const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const start = html.indexOf('// === STATE START ===');
const end = html.indexOf('// === STATE END ===');
assert.ok(start >= 0 && end > start, 'state markers present');
const { trialRemaining, shouldCountUse, stateIsFresh, restoredRunning } =
  new Function(html.slice(start, end) +
    '\nreturn { trialRemaining, shouldCountUse, stateIsFresh, restoredRunning };')();

test('trial remaining never goes negative', () => {
  assert.strictEqual(trialRemaining(0, 10), 10);
  assert.strictEqual(trialRemaining(9, 10), 1);
  assert.strictEqual(trialRemaining(15, 10), 0);
});
test('a use counts only for non-Pro sequences using Pro features', () => {
  assert.strictEqual(shouldCountUse(false, true, false), true);  // line set
  assert.strictEqual(shouldCountUse(false, false, true), true);  // wind set
  assert.strictEqual(shouldCountUse(false, false, false), false); // free timer only
  assert.strictEqual(shouldCountUse(true, true, true), false);    // Pro user
});
test('saved state expires after 12 hours', () => {
  const now = 1_000_000_000_000;
  assert.strictEqual(stateIsFresh(now - 60_000, now), true);
  assert.strictEqual(stateIsFresh(now - 13 * 3600_000, now), false);
  assert.strictEqual(stateIsFresh(0, now), false);
});
test('running timer restores mid-sequence, not long after', () => {
  const now = 1_000_000_000_000;
  assert.strictEqual(restoredRunning(now - 120_000, 5, now), true);   // 3:00 left
  assert.strictEqual(restoredRunning(now - 400_000, 5, now), true);   // just after gun
  assert.strictEqual(restoredRunning(now - 3600_000, 5, now), false); // an hour later
  assert.strictEqual(restoredRunning(0, 5, now), false);
});
