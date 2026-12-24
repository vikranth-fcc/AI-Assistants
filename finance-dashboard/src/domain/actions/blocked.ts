// The one place that refuses the actions docs/05-security.md blocks. There is no code that does
// any of them: this file only names them, so a request for one gets a clear answer.
import type { Approval } from '@/domain/types';
import { t, type TranslationKey } from '@/i18n';
import { inputId } from './parse';

type Blocked = 'payment' | 'bankDetails' | 'journal' | 'period';

const REASON: Readonly<Record<Blocked, TranslationKey>> = {
  payment: 'actions.blocked.payment',
  bankDetails: 'actions.blocked.bankDetails',
  journal: 'actions.blocked.journal',
  period: 'actions.blocked.period',
};

/** Names an assistant, an AI proposal or a later step might use for a blocked action. */
const BLOCKED_TYPES: Readonly<Record<string, Blocked>> = {
  releasePayment: 'payment',
  approvePayment: 'payment',
  approvePaymentProposal: 'payment',
  releasePaymentProposal: 'payment',
  changeVendorBankDetails: 'bankDetails',
  createVendorBankAccount: 'bankDetails',
  changeVendorBankAccount: 'bankDetails',
  postJournal: 'journal',
  openPeriod: 'period',
  closePeriod: 'period',
};

/** True for a name that only ever means a blocked action. */
export const isBlockedType = (type: string): boolean => Object.hasOwn(BLOCKED_TYPES, type);

/**
 * The reason an action is blocked, or null. Runs before every other check, for every action.
 * Approving or rejecting a payment proposal is blocked like releasing a payment.
 */
export function blockedReason(
  type: string,
  input: unknown,
  approvals: readonly Approval[],
): string | null {
  const blocked = Object.hasOwn(BLOCKED_TYPES, type) ? BLOCKED_TYPES[type] : undefined;
  if (blocked !== undefined) return t(REASON[blocked]);
  if (type === 'approve' || type === 'reject') {
    const id = inputId(input);
    const item = approvals.find((a) => a.id === id);
    if (item?.type === 'paymentProposal') return t(REASON.payment);
  }
  return null;
}
