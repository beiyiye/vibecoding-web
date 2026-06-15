import assert from 'node:assert/strict';
import { formatUpdatedAtLabel } from './time.js';

assert.equal(
  formatUpdatedAtLabel('2026-06-13T08:35:00+08:00', new Date('2026-06-13T08:40:00+08:00')),
  '06/13 08:35 · 5 分钟前'
);

assert.equal(
  formatUpdatedAtLabel('2026-06-13T06:30:00+08:00', new Date('2026-06-13T08:40:00+08:00')),
  '06/13 06:30 · 2 小时前'
);

assert.equal(
  formatUpdatedAtLabel('2026-06-12T08:40:00+08:00', new Date('2026-06-13T08:40:00+08:00')),
  '06/12 08:40 · 1 天前'
);

assert.equal(formatUpdatedAtLabel('invalid-date', new Date('2026-06-13T08:40:00+08:00')), 'invalid-date');

console.log('formatUpdatedAtLabel includes absolute and relative update time');
