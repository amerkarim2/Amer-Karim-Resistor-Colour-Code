// Amer Karim Resistor Colour Code - a resistor read from its colour bands and a value turned back into bands, for
// four band and five band resistors, with the tolerance limits (no DOM)
(function (root) {
  'use strict';

  var DIGITS = {
    black: 0, brown: 1, red: 2, orange: 3, yellow: 4,
    green: 5, blue: 6, violet: 7, grey: 8, white: 9
  };
  var MULTIPLIER = {
    black: 1, brown: 10, red: 100, orange: 1000, yellow: 10000,
    green: 100000, blue: 1000000, violet: 10000000, grey: 100000000, white: 1000000000,
    gold: 0.1, silver: 0.01
  };
  var TOLERANCE = { brown: 1, red: 2, gold: 5, silver: 10, none: 20 };
  var ARABIC = {
    black: 'أسود', brown: 'بني', red: 'أحمر', orange: 'برتقالي', yellow: 'أصفر',
    green: 'أخضر', blue: 'أزرق', violet: 'بنفسجي', grey: 'رمادي', white: 'أبيض',
    gold: 'ذهبي', silver: 'فضي', none: 'من غير شريط'
  };
  var ORDER = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];

  function name(v, label) {
    var s = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
    if (!s) throw new Error(label + ' لازم يكون لون');
    return s;
  }
  function digit(v, label) {
    var c = name(v, label);
    if (!(c in DIGITS)) throw new Error('اللون ' + c + ' مش لون رقم صالح في ' + label);
    return DIGITS[c];
  }

  // four bands: two digits, a multiplier, a tolerance. five bands: three digits first.
  function fromBands(opts) {
    var o = opts || {};
    var bands = o.bands;
    if (!Array.isArray(bands) || (bands.length !== 4 && bands.length !== 5)) {
      throw new Error('لازم أربع شرائط أو خمسة');
    }
    var digits = [];
    var i;
    var digitCount = bands.length - 2;
    for (i = 0; i < digitCount; i++) digits.push(digit(bands[i], 'الشريط ' + (i + 1)));
    var multColour = name(bands[digitCount], 'شريط المضاعف');
    if (!(multColour in MULTIPLIER)) throw new Error('اللون ' + multColour + ' مش مضاعف صالح');
    var tolColour = name(bands[digitCount + 1], 'شريط السماحية');
    if (!(tolColour in TOLERANCE)) throw new Error('اللون ' + tolColour + ' مش سماحية صالحة');

    var mantissa = 0;
    for (i = 0; i < digits.length; i++) mantissa = mantissa * 10 + digits[i];
    var ohms = mantissa * MULTIPLIER[multColour];
    var tol = TOLERANCE[tolColour];

    return {
      ohms: ohms,
      tolerancePercent: tol,
      lowOhms: ohms * (1 - tol / 100),
      highOhms: ohms * (1 + tol / 100),
      bands: bands.map(function (b) { return String(b).toLowerCase(); }),
      bandCount: bands.length
    };
  }

  // the other way: a value and a tolerance become the four bands
  function toBands(opts) {
    var o = opts || {};
    var ohms = Number(o.ohms);
    if (!isFinite(ohms) || ohms <= 0) throw new Error('المقاومة لازم تكون رقم أكبر من صفر');
    var tolColour = String(o.tolerance === undefined ? 'gold' : o.tolerance).trim().toLowerCase();
    if (!(tolColour in TOLERANCE)) throw new Error('السماحية ' + tolColour + ' مش معروفة');

    var exponent = Math.floor(Math.log(ohms) / Math.LN10) - 1;
    var mantissa = Math.round(ohms / Math.pow(10, exponent));
    if (mantissa >= 100) { mantissa = Math.round(mantissa / 10); exponent += 1; }
    if (mantissa < 10) { mantissa = mantissa * 10; exponent -= 1; }
    if (exponent < 0 || exponent > 9) throw new Error('القيمة بعيدة عن مدى الشرائط الأربعة: اكتبها بصيغة أخرى');

    var first = ORDER[Math.floor(mantissa / 10)];
    var second = ORDER[mantissa % 10];
    var mult = ORDER[exponent];
    if (!first || !second || !mult) throw new Error('مش قادر أحول القيمة دي لشرائط');

    return {
      bands: [first, second, mult, tolColour],
      ohms: mantissa * Math.pow(10, exponent),
      tolerancePercent: TOLERANCE[tolColour]
    };
  }

  function colours() {
    return {
      digits: ORDER.map(function (c) { return { colour: c, arabic: ARABIC[c], value: DIGITS[c] }; }),
      multipliers: Object.keys(MULTIPLIER).map(function (c) { return { colour: c, arabic: ARABIC[c], factor: MULTIPLIER[c] }; }),
      tolerances: Object.keys(TOLERANCE).map(function (c) { return { colour: c, arabic: ARABIC[c], percent: TOLERANCE[c] }; })
    };
  }

  var api = { fromBands: fromBands, toBands: toBands, colours: colours, DIGITS: DIGITS, MULTIPLIER: MULTIPLIER, TOLERANCE: TOLERANCE };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Resistor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);