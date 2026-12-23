// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { PaymentsDue } from '@/domain/types';

export const paymentsDue: readonly PaymentsDue[] = [
  {
    entity: 'KW',
    overdue: {
      ready: 120000,
      onHold: 99000,
    },
    weeks: [
      {
        weekStart: '2026-12-27',
        ready: 130000,
        onHold: 22000,
      },
      {
        weekStart: '2027-01-03',
        ready: 110000,
        onHold: 15000,
      },
      {
        weekStart: '2027-01-10',
        ready: 95000,
        onHold: 0,
      },
      {
        weekStart: '2027-01-17',
        ready: 80000,
        onHold: 0,
      },
    ],
  },
  {
    entity: 'SA',
    overdue: {
      ready: 96000,
      onHold: 120000,
    },
    weeks: [
      {
        weekStart: '2026-12-27',
        ready: 90000,
        onHold: 18000,
      },
      {
        weekStart: '2027-01-03',
        ready: 70000,
        onHold: 12000,
      },
      {
        weekStart: '2027-01-10',
        ready: 64000,
        onHold: 0,
      },
      {
        weekStart: '2027-01-17',
        ready: 50000,
        onHold: 0,
      },
    ],
  },
  {
    entity: 'AE',
    overdue: {
      ready: 85000,
      onHold: 134000,
    },
    weeks: [
      {
        weekStart: '2026-12-27',
        ready: 60000,
        onHold: 25000,
      },
      {
        weekStart: '2027-01-03',
        ready: 48000,
        onHold: 10000,
      },
      {
        weekStart: '2027-01-10',
        ready: 40000,
        onHold: 0,
      },
      {
        weekStart: '2027-01-17',
        ready: 35000,
        onHold: 0,
      },
    ],
  },
  {
    entity: 'QA',
    overdue: {
      ready: 34000,
      onHold: 6000,
    },
    weeks: [
      {
        weekStart: '2026-12-27',
        ready: 28000,
        onHold: 0,
      },
      {
        weekStart: '2027-01-03',
        ready: 22000,
        onHold: 0,
      },
      {
        weekStart: '2027-01-10',
        ready: 18000,
        onHold: 0,
      },
      {
        weekStart: '2027-01-17',
        ready: 14000,
        onHold: 0,
      },
    ],
  },
];
