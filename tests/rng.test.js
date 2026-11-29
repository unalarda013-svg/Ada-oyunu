import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/logic/rng.js';
test('rng deterministic', () => { const a = makeRng(42), b = makeRng(42); assert.deepEqual([a(), a(), a()], [b(), b(), b()]); });
test('rng range', () => { const r = makeRng(1); for (let i = 0; i < 1000; i++) { const v = r(); assert.ok(v >= 0 && v < 1); } });
test('different seeds differ', () => assert.notEqual(makeRng(1)(), makeRng(2)()));
