// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { CashForecast } from '@/domain/types';

/** 13-week cash forecast from the week of 27 December 2026. */
export const cashForecasts: readonly CashForecast[] = [
  {
    entity: 'KW',
    openingBalance: 980000,
    minimum: 650000,
    weeks: [
      {
        weekStart: '2026-12-27',
        netFlow: -54000,
      },
      {
        weekStart: '2027-01-03',
        netFlow: 40500,
      },
      {
        weekStart: '2027-01-10',
        netFlow: -139500,
      },
      {
        weekStart: '2027-01-17',
        netFlow: 27000,
      },
      {
        weekStart: '2027-01-24',
        netFlow: -81000,
      },
      {
        weekStart: '2027-01-31',
        netFlow: 63000,
      },
      {
        weekStart: '2027-02-07',
        netFlow: -189000,
      },
      {
        weekStart: '2027-02-14',
        netFlow: 49500,
      },
      {
        weekStart: '2027-02-21',
        netFlow: -178500,
      },
      {
        weekStart: '2027-02-28',
        netFlow: 103500,
      },
      {
        weekStart: '2027-03-07',
        netFlow: -67500,
      },
      {
        weekStart: '2027-03-14',
        netFlow: 81000,
      },
      {
        weekStart: '2027-03-21',
        netFlow: 72000,
      },
    ],
    expectedReceipts: [
      {
        id: 'RCPT-GULFSTAR',
        customer: 'Gulf Star Retail',
        amount: 138000,
        expectedDate: '2027-02-21',
      },
    ],
  },
  {
    entity: 'SA',
    openingBalance: 610000,
    minimum: 450000,
    weeks: [
      {
        weekStart: '2026-12-27',
        netFlow: -36000,
      },
      {
        weekStart: '2027-01-03',
        netFlow: 27000,
      },
      {
        weekStart: '2027-01-10',
        netFlow: -93000,
      },
      {
        weekStart: '2027-01-17',
        netFlow: 18000,
      },
      {
        weekStart: '2027-01-24',
        netFlow: -54000,
      },
      {
        weekStart: '2027-01-31',
        netFlow: 42000,
      },
      {
        weekStart: '2027-02-07',
        netFlow: -126000,
      },
      {
        weekStart: '2027-02-14',
        netFlow: 33000,
      },
      {
        weekStart: '2027-02-21',
        netFlow: -27000,
      },
      {
        weekStart: '2027-02-28',
        netFlow: 69000,
      },
      {
        weekStart: '2027-03-07',
        netFlow: -45000,
      },
      {
        weekStart: '2027-03-14',
        netFlow: 54000,
      },
      {
        weekStart: '2027-03-21',
        netFlow: 48000,
      },
    ],
    expectedReceipts: [],
  },
  {
    entity: 'AE',
    openingBalance: 240000,
    minimum: 200000,
    weeks: [
      {
        weekStart: '2026-12-27',
        netFlow: -18000,
      },
      {
        weekStart: '2027-01-03',
        netFlow: 13500,
      },
      {
        weekStart: '2027-01-10',
        netFlow: -46500,
      },
      {
        weekStart: '2027-01-17',
        netFlow: 9000,
      },
      {
        weekStart: '2027-01-24',
        netFlow: -27000,
      },
      {
        weekStart: '2027-01-31',
        netFlow: 21000,
      },
      {
        weekStart: '2027-02-07',
        netFlow: -63000,
      },
      {
        weekStart: '2027-02-14',
        netFlow: 16500,
      },
      {
        weekStart: '2027-02-21',
        netFlow: -13500,
      },
      {
        weekStart: '2027-02-28',
        netFlow: 34500,
      },
      {
        weekStart: '2027-03-07',
        netFlow: -22500,
      },
      {
        weekStart: '2027-03-14',
        netFlow: 27000,
      },
      {
        weekStart: '2027-03-21',
        netFlow: 24000,
      },
    ],
    expectedReceipts: [],
  },
  {
    entity: 'QA',
    openingBalance: 310000,
    minimum: 200000,
    weeks: [
      {
        weekStart: '2026-12-27',
        netFlow: -12000,
      },
      {
        weekStart: '2027-01-03',
        netFlow: 9000,
      },
      {
        weekStart: '2027-01-10',
        netFlow: -31000,
      },
      {
        weekStart: '2027-01-17',
        netFlow: 6000,
      },
      {
        weekStart: '2027-01-24',
        netFlow: -18000,
      },
      {
        weekStart: '2027-01-31',
        netFlow: 14000,
      },
      {
        weekStart: '2027-02-07',
        netFlow: -42000,
      },
      {
        weekStart: '2027-02-14',
        netFlow: 11000,
      },
      {
        weekStart: '2027-02-21',
        netFlow: -9000,
      },
      {
        weekStart: '2027-02-28',
        netFlow: 23000,
      },
      {
        weekStart: '2027-03-07',
        netFlow: -15000,
      },
      {
        weekStart: '2027-03-14',
        netFlow: 18000,
      },
      {
        weekStart: '2027-03-21',
        netFlow: 16000,
      },
    ],
    expectedReceipts: [],
  },
];
