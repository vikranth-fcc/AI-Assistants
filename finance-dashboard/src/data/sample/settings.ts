// Sample settings. Targets are stored here, not in code (docs/02-screens-and-kpis.md).
import { defaultSettings } from '@/app/settings';
import type { Settings } from '@/domain/types';
import { covenants } from './debt';

export const settings: Settings = {
  ...defaultSettings,
  // Open decision D1: the CFO approves orders from KWD 50,000 until the client confirms.
  highValueLimit: 50000,
  reportingMonth: '2026-11',
  covenants,
  targets: {
    daysToCollect: 75,
    daysToPay: 60,
    daysToApproveInvoice: 5,
    unreconciledBankLines: 10,
  },
};
