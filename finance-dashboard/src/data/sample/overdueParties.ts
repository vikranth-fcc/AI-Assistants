// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { OverdueCustomer, OverdueVendor } from '@/domain/types';

export const overdueCustomers: readonly OverdueCustomer[] = [
  {
    name: 'Marina Contracting',
    entity: 'AE',
    overdue: 164000,
    oldestDays: 97,
  },
  {
    name: 'Gulf Star Retail',
    entity: 'KW',
    overdue: 138000,
    oldestDays: 46,
  },
  {
    name: 'Desert Line Logistics',
    entity: 'SA',
    overdue: 121000,
    oldestDays: 71,
  },
  {
    name: 'Burj Interiors',
    entity: 'AE',
    overdue: 118000,
    oldestDays: 88,
  },
  {
    name: 'Pearl Foods',
    entity: 'SA',
    overdue: 94000,
    oldestDays: 39,
  },
  {
    name: 'Al Bahr Marine Services',
    entity: 'KW',
    overdue: 81000,
    oldestDays: 34,
  },
  {
    name: 'Oasis Medical Supplies',
    entity: 'QA',
    overdue: 26000,
    oldestDays: 28,
  },
];

export const overdueVendors: readonly OverdueVendor[] = [
  {
    name: 'Desert Line Logistics',
    entity: 'SA',
    overdue: 92000,
    oldestDays: 58,
  },
  {
    name: 'Atlas Facilities',
    entity: 'KW',
    overdue: 71000,
    oldestDays: 43,
  },
  {
    name: 'Pearl Office Systems',
    entity: 'AE',
    overdue: 66000,
    oldestDays: 75,
  },
  {
    name: 'Najd Security Services',
    entity: 'SA',
    overdue: 54000,
    oldestDays: 37,
  },
  {
    name: 'Burj Print House',
    entity: 'AE',
    overdue: 39000,
    oldestDays: 64,
  },
  {
    name: 'Oasis Medical Supplies',
    entity: 'QA',
    overdue: 12000,
    oldestDays: 22,
  },
];
