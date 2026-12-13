'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { clampContentBounds, clampSplitRatio, splitBounds, moveById } = require('../electron/layout-policy.cjs');

test('keeps web content bounds inside the window', () => {
  assert.deepEqual(clampContentBounds({ x: 8, y: 80, width: 5000, height: 5000 }, 1000, 700), { x: 8, y: 80, width: 992, height: 620 });
  assert.deepEqual(clampContentBounds({ x: -5, y: -5, width: -1, height: 10 }, 1000, 700), { x: 0, y: 0, width: 0, height: 10 });
  assert.equal(clampContentBounds({ x: 0, y: 0, width: NaN, height: 1 }, 1000, 700), null);
  assert.equal(clampContentBounds(undefined, 1000, 700), null);
});

test('splits content into two non-overlapping panes', () => {
  const [left, right] = splitBounds({ x: 10, y: 20, width: 1008, height: 500 }, 0.5);
  assert.equal(left.width, 500);
  assert.equal(right.x, 518);
  assert.equal(right.x + right.width, 1018);
  assert.equal(clampSplitRatio(0.99), 0.7);
  assert.equal(clampSplitRatio('x'), 0.5);
});

test('reorders tabs in both directions', () => {
  const ids = (items) => items.map((item) => item.id).join('');
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.equal(moveById(items, 'a', 'b'), true);
  assert.equal(ids(items), 'bac');
  moveById(items, 'c', 'b');
  assert.equal(ids(items), 'cba');
  assert.equal(moveById(items, 'a', 'missing'), false);
});

test('the request filter passes its rule set to the host matcher', () => {
  const main = fs.readFileSync(path.join(__dirname, '../electron/main.cjs'), 'utf8');
  assert.match(main, /isBlockedHost\(requestHost, blockedHosts\)/);
});

test('encrypted files are parsed from the decrypt result, not the wrapper object', () => {
  const main = fs.readFileSync(path.join(__dirname, '../electron/main.cjs'), 'utf8');
  assert.match(main, /const \{ result \} = await safeStorage\.decryptStringAsync/);
});
