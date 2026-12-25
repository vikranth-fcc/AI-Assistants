// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { PaymentRun } from '@/domain/types';

export const paymentRuns: readonly PaymentRun[] = [
  {
    id: 'PAY-0917',
    entity: 'KW',
    amount: 212000,
    vendorCount: 42,
    proposalCreated: true,
    bankDetailsChecked: true,
  },
];
