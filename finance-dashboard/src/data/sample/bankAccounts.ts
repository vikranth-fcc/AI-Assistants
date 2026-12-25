// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { BankAccount } from '@/domain/types';

export const bankAccounts: readonly BankAccount[] = [
  {
    entity: 'KW',
    name: 'Main operating account',
    balance: 760000,
    unreconciledLines: 3,
  },
  {
    entity: 'KW',
    name: 'Payroll account',
    balance: 220000,
    unreconciledLines: 0,
  },
  {
    entity: 'SA',
    name: 'Operating account',
    balance: 610000,
    unreconciledLines: 7,
  },
  {
    entity: 'AE',
    name: 'Operating account',
    balance: 240000,
    unreconciledLines: 12,
  },
  {
    entity: 'QA',
    name: 'Operating account',
    balance: 310000,
    unreconciledLines: 1,
  },
];
