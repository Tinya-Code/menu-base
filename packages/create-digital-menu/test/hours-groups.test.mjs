import { test } from 'node:test';
import assert from 'node:assert/strict';

import { groupBusinessHours, WEEK_DAYS } from '../template/src/storefront/services/business-hours.service.js';

/** polleria-doraditos payload: Wed closes at 22:30, Fri is closed, Sun differs. */
const MIXED = {
  mon: { isOpen: true, open: '17:30', close: '23:30' },
  tue: { isOpen: true, open: '17:30', close: '23:30' },
  wed: { isOpen: true, open: '17:30', close: '22:30' },
  thu: { isOpen: true, open: '17:30', close: '23:30' },
  fri: { isOpen: false, open: '17:30', close: '23:30' },
  sat: { isOpen: true, open: '17:30', close: '23:30' },
  sun: { isOpen: true, open: '11:30', close: '23:30' },
};

test('groups by value even when the days are not adjacent', () => {
  // S8: `fri` sits between `thu` and `sat`, yet all four share one bucket.
  const groups = groupBusinessHours({
    ...MIXED,
    wed: { isOpen: true, open: '17:30', close: '23:30' },
  });

  assert.deepEqual(
    groups.map((g) => g.keys),
    [['mon', 'tue', 'wed', 'thu', 'sat'], ['fri'], ['sun']],
  );
  assert.deepEqual(
    groups.map((g) => g.label),
    ['Lun, Mar, Mie, Jue, Sáb', 'Viernes', 'Domingo'],
  );
});

test('a genuinely divergent day gets its own card (S9)', () => {
  // S9: 22:30 was a data error, but the grouping must survive the real case.
  // `wed` splits off; `thu` and `sat` still join `mon`/`tue` by value.
  const groups = groupBusinessHours(MIXED);

  assert.deepEqual(
    groups.map((g) => g.keys),
    [['mon', 'tue', 'thu', 'sat'], ['wed'], ['fri'], ['sun']],
  );
  assert.deepEqual(
    groups.map((g) => g.label),
    ['Lun, Mar, Jue, Sáb', 'Miércoles', 'Viernes', 'Domingo'],
  );
  assert.deepEqual(
    groups.map((g) => [g.isOpen, g.open, g.close]),
    [[true, '17:30', '23:30'], [true, '17:30', '22:30'], [false, null, null], [true, '11:30', '23:30']],
  );
});

test('closed days collapse into one isOpen:false group', () => {
  const groups = groupBusinessHours(MIXED);
  const closed = groups.filter((g) => !g.isOpen);

  assert.equal(closed.length, 1);
  assert.deepEqual(closed[0].keys, ['fri']);
  assert.equal(closed[0].open, null);
  assert.equal(closed[0].close, null);
});

test('a single day uses the full name, never the abbreviation (S10)', () => {
  const groups = groupBusinessHours({
    sun: { isOpen: true, open: '11:30', close: '23:30' },
  });

  assert.equal(groups.length, 1);
  assert.equal(groups[0].label, 'Domingo');
  assert.notEqual(groups[0].label, 'Dom');
});

test('every day identical collapses to a single group', () => {
  const day = { isOpen: true, open: '11:00', close: '22:30' };
  const groups = groupBusinessHours(Object.fromEntries(WEEK_DAYS.map((d) => [d.key, day])));

  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].keys, ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
});

test('an absent schedule renders nothing, not "closed"', () => {
  // Days are optional in businessHoursSchema: no data is not closure.
  assert.deepEqual(groupBusinessHours({}), []);
  assert.deepEqual(groupBusinessHours(undefined), []);

  const groups = groupBusinessHours({ mon: { isOpen: true, open: '11:00', close: '22:30' } });
  assert.deepEqual(groups.map((g) => g.keys), [['mon']]);
});

test('groups keep the canonical Monday-first week order', () => {
  const groups = groupBusinessHours({
    sun: { isOpen: true, open: '11:30', close: '23:30' },
    sat: { isOpen: true, open: '17:30', close: '23:30' },
    mon: { isOpen: true, open: '17:30', close: '23:30' },
  });

  // `mon` appears first in the week, so its bucket leads even though `sun` was
  // the first key in the object literal.
  assert.deepEqual(groups.map((g) => g.keys), [['mon', 'sat'], ['sun']]);
});
