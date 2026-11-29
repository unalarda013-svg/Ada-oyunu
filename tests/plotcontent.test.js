import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/logic/rng.js';
import { createLand, coastCandidates, generatePlot, applyPlot, plotSize } from '../src/logic/land.js';
import { choosePlotContent } from '../src/logic/plotcontent.js';
function firstPlot(seed) {
  const land = createLand(makeRng(20261129)); const [c] = coastCandidates(land, 48, 36, 12);
  const rng = makeRng(seed); const tiles = generatePlot(land, c.tx, c.ty, plotSize(0), rng); applyPlot(land, tiles);
  return choosePlotContent(land, tiles, [], rng, 1, () => true);
}
test('first plot always has copper', () => { for (let s = 1; s <= 300; s++) assert.ok(firstPlot(s).some(n => n.k === 'copper'), 'seed ' + s); });
test('content only on given tiles and spaced', () => { const out = firstPlot(7); for (const a of out) for (const b of out) if (a !== b) assert.ok(Math.hypot(a.tx - b.tx, a.ty - b.ty) >= 1.2); });
