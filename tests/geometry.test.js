// Extracts the pure geometry section from app.html and tests it with node:test.
// Run: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const start = html.indexOf('// === GEOMETRY START ===');
const end = html.indexOf('// === GEOMETRY END ===');
assert.ok(start >= 0 && end > start, 'geometry markers present in app.html');
const { lineGeometry, closingSpeed } = new Function(
  html.slice(start, end) + '\nreturn { lineGeometry, closingSpeed };'
)();

// Helper: place points by nm offsets (east, north) from a reference at 42N.
const REF = { lat: 42, lon: -87 };
function pt(eastNm, northNm) {
  return {
    lat: REF.lat + northNm / 60,
    lon: REF.lon + eastNm / (60 * Math.cos(REF.lat * Math.PI / 180)),
  };
}
const approx = (a, b, eps = 0.01) => Math.abs(a - b) < eps;

test('square line: no favored end, zero bias', () => {
  // Wind from north, PIN west, RC east: line bears 090, square to wind.
  const g = lineGeometry(pt(0, -0.1), pt(-0.1, 0), pt(0.1, 0), 0);
  assert.strictEqual(g.favored, '');
  assert.strictEqual(g.favorBias, 0);
});

test('RC favored when PIN->RC bears 080 with wind from 000 (issue #3 example)', () => {
  const len = 0.2, brg = 80 * Math.PI / 180;
  const rc = pt(len * Math.sin(brg), len * Math.cos(brg));
  const g = lineGeometry(pt(0, -0.1), pt(0, 0), rc, 0);
  assert.strictEqual(g.favored, 'RC');
  assert.strictEqual(g.favorBias, 10); // 10 degrees off square, not doubled
});

test('PIN favored when PIN is farther upwind', () => {
  const len = 0.2, brg = 100 * Math.PI / 180;
  const rc = pt(len * Math.sin(brg), len * Math.cos(brg));
  const g = lineGeometry(pt(0, -0.1), pt(0, 0), rc, 0);
  assert.strictEqual(g.favored, 'PIN');
  assert.strictEqual(g.favorBias, 10);
});

test('wind wrap-around at 000/360', () => {
  const len = 0.2, brg = 80 * Math.PI / 180;
  const rc = pt(len * Math.sin(brg), len * Math.cos(brg));
  const a = lineGeometry(pt(0, -0.1), pt(0, 0), rc, 359);
  const b = lineGeometry(pt(0, -0.1), pt(0, 0), rc, 1);
  assert.strictEqual(a.favored, 'RC');
  assert.strictEqual(b.favored, 'RC');
  assert.ok(Math.abs(a.favorBias - b.favorBias) <= 2);
});

test('signed distance: pre-start positive, course side negative (OCS)', () => {
  const pin = pt(-0.1, 0), rc = pt(0.1, 0);
  const below = lineGeometry(pt(0, -0.05), pin, rc, 0);
  const above = lineGeometry(pt(0, 0.05), pin, rc, 0);
  assert.ok(approx(below.signedDist, 0.05));
  assert.ok(approx(above.signedDist, -0.05));
  assert.strictEqual(below.beyond, '');
});

test('beyond PIN: distance is to the segment end, not the infinite line', () => {
  const pin = pt(-0.1, 0), rc = pt(0.1, 0);
  const g = lineGeometry(pt(-0.3, -0.05), pin, rc, 0);
  assert.strictEqual(g.beyond, 'PIN');
  assert.ok(approx(g.distSeg, Math.hypot(0.2, 0.05)));
  assert.ok(approx(g.signedDist, 0.05));
});

test('beyond RC', () => {
  const pin = pt(-0.1, 0), rc = pt(0.1, 0);
  const g = lineGeometry(pt(0.25, -0.03), pin, rc, 0);
  assert.strictEqual(g.beyond, 'RC');
  assert.ok(approx(g.distSeg, Math.hypot(0.15, 0.03)));
});

test('closing speed: toward line positive, parallel ~0, away negative', () => {
  const pin = pt(-0.1, 0), rc = pt(0.1, 0);
  const g = lineGeometry(pt(0, -0.1), pin, rc, 0); // below line, line is north
  assert.ok(approx(closingSpeed(0, 6, g), 6));      // sailing north at 6kt
  assert.ok(approx(closingSpeed(6, 0, g), 0));      // sailing east, parallel
  assert.ok(approx(closingSpeed(0, -6, g), -6));    // sailing south, away
});

test('closing speed from OCS side heads back toward line', () => {
  const pin = pt(-0.1, 0), rc = pt(0.1, 0);
  const g = lineGeometry(pt(0, 0.1), pin, rc, 0); // above line
  assert.ok(approx(closingSpeed(0, -6, g), 6));     // sailing south returns
  assert.ok(approx(closingSpeed(0, 6, g), -6));
});
