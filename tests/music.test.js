import { test } from 'node:test';
import assert from 'node:assert/strict';
import { notesDue } from '../src/logic/music.js';
test('after a long gap only a couple of notes are due', () => { const r = notesDue(10, 310, 0.42, 0.3); assert.ok(r.times.length <= 2, String(r.times.length)); assert.ok(r.next > 310); });
test('normal scheduling covers lookahead window', () => { const r = notesDue(10, 10, 0.42, 0.3); assert.equal(r.times.length, 1); assert.ok(Math.abs(r.next - 10.42) < 1e-9); });
