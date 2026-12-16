import assert from 'node:assert/strict';
import { test } from 'node:test';
import { holdBox, holdPick, replaceDish } from '../src/lib/hold';

const layer = { w: 390, h: 800 };
const lunch = { x: 170, y: 500, w: 100, h: 112 }, dinner = { x: 276, y: 500, w: 100, h: 112 };

test('the hold pop-up stays on screen and above the meal, or below when there is no room', () => {
  for (const tile of [lunch, dinner]) for (const n of [1, 2, 3, 4]) {
    const b = holdBox(n, tile, layer);
    assert.ok(b.x >= 12 && b.x + b.w <= layer.w - 12 + 0.01);
    assert.ok(b.y + b.h < tile.y);
  }
  const low = holdBox(3, { ...lunch, y: 60 }, layer);
  assert.ok(!low.above && low.y > 60 + 112);
});

test('sliding picks the dish under the finger and sliding away cancels', () => {
  const b = holdBox(3, dinner, layer);
  assert.equal(holdPick(b, dinner, 3, b.x + 10, 550), 0);
  assert.equal(holdPick(b, dinner, 3, b.x + b.w / 2, 550), 1);
  assert.equal(holdPick(b, dinner, 3, 389, 550), 2);
  assert.equal(holdPick(b, dinner, 3, 300, 790), -1);
});

test('replacing one dish keeps the others and never lists a dish twice', () => {
  assert.deepEqual(replaceDish(['a', 'b', 'c'], 1, 'x'), ['a', 'x', 'c']);
  assert.deepEqual(replaceDish(['a', 'b', 'x'], 0, 'x'), ['x', 'b']);
  assert.deepEqual(replaceDish([], 0, 'x'), ['x']);
});
