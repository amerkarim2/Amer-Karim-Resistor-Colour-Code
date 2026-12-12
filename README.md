# Amer Karim - Resistor Colour Code

An Arabic study tool for reading a resistor from its colour bands, and for turning a value back into the bands a four band resistor would carry.

**Live page:** https://amerkarim2.github.io/Amer-Karim-Resistor-Colour-Code/

## What it does

- **Bands to value.** Pick the colours of a four band or a five band resistor and the page gives the resistance, the tolerance, and the lowest and highest values that tolerance allows.
- **Value to bands.** A resistance and a tolerance come back as the four bands, in Arabic.
- **The colour table.** Every digit colour with its digit and its multiplier, plus gold and silver as dividers.

## The rules

The first two bands of a four band resistor are digits, the third is the multiplier and the fourth is the tolerance. A five band resistor carries three digits before the multiplier, which is how 1 percent values are marked.

    brown black red gold  =  1 0 x 100, 5 percent  =  1000 ohms, from 950 to 1050

Gold as a multiplier divides by ten and silver by a hundred, which is how the small values below ten ohms are marked. No fourth band at all means 20 percent.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking. The colour tables live in `lib.js` and run unchanged in the browser and in Node.

```bash
npm test
```

## Tests

Ten tests in `test/resistor.test.js` with the built-in `node:test` runner: brown black red gold as a thousand ohms with its limits, yellow violet orange silver as forty seven thousand within ten percent, a five band resistor taking three digits, gold and silver multipliers dividing the value down, a missing tolerance band meaning twenty percent, a value turning back into its four bands, a round trip over nine values from ten ohms to 820 thousand, the colour table carrying every digit and both dividers, the refusals for the wrong number of bands, an unknown colour, a bad multiplier, a bad tolerance, a zero value and a value beyond the four band range, the library loaded in a bare context with no `module` object, and that the page loads the same library the tests run.

## Licence

MIT, see `LICENSE`.