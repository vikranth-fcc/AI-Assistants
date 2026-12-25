// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { Ageing } from '@/domain/types';

export const ageing: readonly Ageing[] = [
  {
    entity: 'KW',
    receivables: {
      notDue: 1120000,
      days1to30: 310000,
      days31to60: 140000,
      days61to90: 72000,
      over90: 58000,
    },
    payables: {
      notDue: 610000,
      days1to30: 140000,
      days31to60: 52000,
      days61to90: 18000,
      over90: 9000,
    },
  },
  {
    entity: 'SA',
    receivables: {
      notDue: 830000,
      days1to30: 260000,
      days31to60: 150000,
      days61to90: 96000,
      over90: 74000,
    },
    payables: {
      notDue: 470000,
      days1to30: 120000,
      days31to60: 60000,
      days61to90: 25000,
      over90: 11000,
    },
  },
  {
    entity: 'AE',
    receivables: {
      notDue: 430000,
      days1to30: 190000,
      days31to60: 160000,
      days61to90: 121000,
      over90: 138000,
    },
    payables: {
      notDue: 290000,
      days1to30: 95000,
      days31to60: 62000,
      days61to90: 38000,
      over90: 24000,
    },
  },
  {
    entity: 'QA',
    receivables: {
      notDue: 320000,
      days1to30: 70000,
      days31to60: 24000,
      days61to90: 9000,
      over90: 4000,
    },
    payables: {
      notDue: 150000,
      days1to30: 28000,
      days31to60: 9000,
      days61to90: 3000,
      over90: 0,
    },
  },
];
