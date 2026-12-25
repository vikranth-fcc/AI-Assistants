// Sample values agreed by the author on 2026-12-25. They are not from any loan agreement.
import type { CovenantDefinition, DebtPosition } from '@/domain/types';

export const covenants: readonly CovenantDefinition[] = [
  {
    id: 'netDebtToEbitda',
    name: 'Net debt to EBITDA',
    numerator: [{ measure: 'totalDebt' }, { measure: 'cash', subtract: true }],
    denominator: [{ measure: 'ebitda' }],
    kind: 'maximum',
    limit: 3,
    warnWithin: 0.1,
    certificateDue: '2027-01-15',
  },
  {
    id: 'interestCover',
    name: 'Interest cover',
    numerator: [{ measure: 'ebitda' }],
    denominator: [{ measure: 'interest' }],
    kind: 'minimum',
    limit: 4,
    warnWithin: 0.1,
    certificateDue: '2027-01-15',
  },
  {
    id: 'debtServiceCover',
    name: 'Debt service cover',
    numerator: [{ measure: 'operatingCashFlow' }],
    denominator: [{ measure: 'principal' }, { measure: 'interest' }],
    kind: 'minimum',
    limit: 1.25,
    warnWithin: 0.1,
    certificateDue: '2027-01-15',
  },
];

export const debtPositions: readonly DebtPosition[] = [
  {
    entity: 'KW',
    facilities: [
      { name: 'Term loan', limit: 3000000, drawn: 2600000 },
      { name: 'Revolving facility', limit: 1000000, drawn: 400000 },
    ],
    repayments: [
      { date: '2026-12-31', amount: 200000 },
      { date: '2027-03-31', amount: 200000 },
    ],
    lastTwelveMonths: {
      month: '2026-11',
      interest: 180000,
      principal: 800000,
      operatingCashFlow: 1450000,
    },
    earlierMonths: [
      {
        month: '2025-12',
        actual: { revenue: 770000, directCost: 435050, staffCost: 146300, otherCost: 63140 },
      },
    ],
  },
  {
    entity: 'SA',
    facilities: [{ name: 'Term loan', limit: 2000000, drawn: 1800000 }],
    repayments: [
      { date: '2026-12-31', amount: 120000 },
      { date: '2027-03-31', amount: 120000 },
    ],
    lastTwelveMonths: {
      month: '2026-11',
      interest: 108000,
      principal: 480000,
      operatingCashFlow: 700000,
    },
    earlierMonths: [
      {
        month: '2025-12',
        actual: { revenue: 535000, directCost: 330630, staffCost: 92020, otherCost: 42800 },
      },
    ],
  },
  {
    entity: 'AE',
    facilities: [{ name: 'Working capital facility', limit: 1200000, drawn: 900000 }],
    repayments: [
      { date: '2026-12-31', amount: 60000 },
      { date: '2027-03-31', amount: 60000 },
    ],
    lastTwelveMonths: {
      month: '2026-11',
      interest: 54000,
      principal: 240000,
      operatingCashFlow: 150000,
    },
    earlierMonths: [
      {
        month: '2025-12',
        actual: { revenue: 415000, directCost: 280125, staffCost: 80925, otherCost: 38180 },
      },
    ],
  },
  {
    entity: 'QA',
    facilities: [],
    repayments: [],
    lastTwelveMonths: {
      month: '2026-11',
      interest: 0,
      principal: 0,
      operatingCashFlow: 200000,
    },
    earlierMonths: [
      {
        month: '2025-12',
        actual: { revenue: 206000, directCost: 115360, staffCost: 32960, otherCost: 15450 },
      },
    ],
  },
];
