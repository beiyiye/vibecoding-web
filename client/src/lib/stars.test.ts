import assert from 'node:assert/strict';
import { getFilledStars } from './stars.js';

assert.equal(getFilledStars(0), 1);
assert.equal(getFilledStars(29), 1);
assert.equal(getFilledStars(30), 2);
assert.equal(getFilledStars(49), 2);
assert.equal(getFilledStars(50), 3);
assert.equal(getFilledStars(69), 3);
assert.equal(getFilledStars(70), 4);
assert.equal(getFilledStars(89), 4);
assert.equal(getFilledStars(90), 5);
assert.equal(getFilledStars(100), 5);

console.log('getFilledStars matches PRD F2.1 boundaries');
