const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = require('../lib.js');

test('brown black red gold is one thousand ohms within five percent', () => {
  const r = R.fromBands({ bands: ['brown', 'black', 'red', 'gold'] });
  assert.strictEqual(r.ohms, 1000);
  assert.strictEqual(r.tolerancePercent, 5);
  assert.strictEqual(r.lowOhms, 950);
  assert.strictEqual(r.highOhms, 1050);
});

test('yellow violet orange silver is forty seven thousand ohms within ten percent', () => {
  const r = R.fromBands({ bands: ['yellow', 'violet', 'orange', 'silver'] });
  assert.strictEqual(r.ohms, 47000);
  assert.ok(Math.abs(r.lowOhms - 42300) < 1e-6, 'low ' + r.lowOhms);
  assert.ok(Math.abs(r.highOhms - 51700) < 1e-6, 'high ' + r.highOhms);
});

test('a five band resistor takes three digits', () => {
  const r = R.fromBands({ bands: ['green', 'blue', 'black', 'brown', 'brown'] });
  assert.strictEqual(r.ohms, 5600);
  assert.strictEqual(r.tolerancePercent, 1);
  assert.strictEqual(r.bandCount, 5);
});

test('gold and silver as the multiplier divide the value down', () => {
  assert.ok(Math.abs(R.fromBands({ bands: ['red', 'red', 'gold', 'gold'] }).ohms - 2.2) < 1e-12);
  assert.ok(Math.abs(R.fromBands({ bands: ['red', 'red', 'silver', 'gold'] }).ohms - 0.22) < 1e-12);
});

test('no tolerance band means twenty percent', () => {
  const r = R.fromBands({ bands: ['brown', 'black', 'red', 'none'] });
  assert.strictEqual(r.tolerancePercent, 20);
  assert.strictEqual(r.lowOhms, 800);
  assert.strictEqual(r.highOhms, 1200);
});

test('a value turns back into the four bands', () => {
  const r = R.toBands({ ohms: 4700 });
  assert.deepStrictEqual(r.bands, ['yellow', 'violet', 'red', 'gold']);
  assert.strictEqual(r.ohms, 4700);
  assert.strictEqual(r.tolerancePercent, 5);
  const brown = R.toBands({ ohms: 1000, tolerance: 'brown' });
  assert.deepStrictEqual(brown.bands, ['brown', 'black', 'red', 'brown']);
  assert.strictEqual(brown.tolerancePercent, 1);
});

test('the bands and the value agree in both directions', () => {
  const values = [10, 22, 47, 100, 330, 1000, 2200, 47000, 820000];
  for (const v of values) {
    const bands = R.toBands({ ohms: v }).bands;
    const back = R.fromBands({ bands: bands });
    assert.ok(Math.abs(back.ohms - v) < 1e-6 * v, 'round trip for ' + v + ' gave ' + back.ohms);
  }
});

test('the colour table lists every digit and both divider multipliers', () => {
  const c = R.colours();
  assert.strictEqual(c.digits.length, 10);
  assert.strictEqual(c.digits[0].colour, 'black');
  assert.strictEqual(c.digits[9].value, 9);
  assert.ok(c.multipliers.some(m => m.colour === 'gold' && m.factor === 0.1));
  assert.ok(c.tolerances.some(t => t.colour === 'silver' && t.percent === 10));
});

test('bad input is refused with an Arabic message', () => {
  assert.throws(() => R.fromBands({ bands: ['brown', 'black', 'red'] }), /أربع شرائط/);
  assert.throws(() => R.fromBands({ bands: ['pink', 'black', 'red', 'gold'] }), /مش لون رقم/);
  assert.throws(() => R.fromBands({ bands: ['brown', 'black', 'none', 'gold'] }), /مضاعف/);
  assert.throws(() => R.fromBands({ bands: ['brown', 'black', 'red', 'blue'] }), /سماحية/);
  assert.throws(() => R.toBands({ ohms: 0 }), /أكبر من صفر/);
  assert.throws(() => R.toBands({ ohms: 1000, tolerance: 'blue' }), /السماحية/);
  assert.throws(() => R.toBands({ ohms: 1e12 }), /مدى/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Resistor.fromBands, 'function');
  assert.strictEqual(ctx.Resistor.fromBands({ bands: ['orange', 'orange', 'brown', 'gold'] }).ohms, 330);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Resistor\.(fromBands|toBands)/.test(html), 'the page must call the library');
});