// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { DepartmentBudget } from '@/domain/types';

/** Year to date, all entities. */
export const budgets: readonly DepartmentBudget[] = [
  {
    department: 'Marketing',
    used: 312000,
    budget: 300000,
  },
  {
    department: 'IT',
    used: 288000,
    budget: 300000,
  },
  {
    department: 'Operations',
    used: 880000,
    budget: 1000000,
  },
  {
    department: 'Administration',
    used: 414000,
    budget: 460000,
  },
  {
    department: 'Human Resources',
    used: 178000,
    budget: 220000,
  },
];
