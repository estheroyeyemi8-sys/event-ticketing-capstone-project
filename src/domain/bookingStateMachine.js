import { DomainError } from './errors.js';

export const BOOKING_STATES = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
  CHECKED_IN: 'checked_in',
});

const transitions = Object.freeze({
  pending: ['paid', 'cancelled'],
  paid: ['checked_in', 'refunded', 'cancelled'],
  cancelled: [],
  refunded: [],
  checked_in: [],
});

export function canTransition(from, to) {
  return transitions[from]?.includes(to) ?? false;
}

export function assertTransition(from, to) {
  if (!canTransition(from, to)) {
    throw new DomainError(
      'INVALID_TRANSITION',
      `Cannot transition booking from "${from}" to "${to}"`,
      { from, to },
    );
  }
}