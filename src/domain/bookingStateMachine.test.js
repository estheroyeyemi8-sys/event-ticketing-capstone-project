import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BOOKING_STATES,
  canTransition,
  assertTransition,
} from './bookingStateMachine.js';

const allowedMoves = [
  ['pending', 'paid'],
  ['pending', 'cancelled'],
  ['paid', 'checked_in'],
  ['paid', 'refunded'],
  ['paid', 'cancelled'],
];

const illegalMoves = [
  ['pending', 'checked_in'],
  ['pending', 'refunded'],
  ['paid', 'pending'],
  ['cancelled', 'pending'],
  ['cancelled', 'paid'],
  ['refunded', 'pending'],
  ['refunded', 'paid'],
  ['checked_in', 'pending'],
  ['checked_in', 'paid'],
];

test('all defined booking states exist', () => {
  assert.deepEqual(Object.values(BOOKING_STATES), [
    'pending',
    'paid',
    'cancelled',
    'refunded',
    'checked_in',
  ]);
});

for (const [from, to] of allowedMoves) {
  test(`allows ${from} to ${to}`, () => {
    assert.equal(canTransition(from, to), true);
    assert.doesNotThrow(() => assertTransition(from, to));
  });
}

for (const [from, to] of illegalMoves) {
  test(`rejects ${from} to ${to}`, () => {
    assert.equal(canTransition(from, to), false);

    assert.throws(
      () => assertTransition(from, to),
      (error) => error.code === 'INVALID_TRANSITION',
    );
  });
}

test('rejects unknown booking states', () => {
  assert.equal(canTransition('unknown', 'paid'), false);
  assert.throws(
    () => assertTransition('unknown', 'paid'),
    { code: 'INVALID_TRANSITION' },
  );
});