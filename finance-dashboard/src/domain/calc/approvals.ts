import type { Approval, ApprovalType, Role } from '@/domain/types';
import { sum } from './math';

/** Approvals waiting longer than this are late. */
export const LATE_AFTER_DAYS = 5;

/** Items waiting for this role: purchase orders at its step, and items without approval steps. */
export const waitingFor = (role: Role, approvals: readonly Approval[]): Approval[] =>
  approvals.filter((a) => a.stage === undefined || a.stage === role);

export const isLate = (a: Approval): boolean => a.daysWaiting > LATE_AFTER_DAYS;

export interface ApprovalSummary {
  readonly count: number;
  readonly late: number;
  readonly value: number;
}

export const summarizeApprovals = (approvals: readonly Approval[]): ApprovalSummary => ({
  count: approvals.length,
  late: approvals.filter(isLate).length,
  value: sum(approvals.map((a) => a.amount)),
});

export const WAITING_GROUPS = ['0-2', '3-5', '6-8', '9+'] as const;
export type WaitingGroup = (typeof WAITING_GROUPS)[number];

/** Waiting time group for the heatmap: 0–2, 3–5, 6–8 or 9+ days. */
export function waitingGroup(days: number): WaitingGroup {
  if (days < 3) return '0-2';
  if (days < 6) return '3-5';
  if (days < 9) return '6-8';
  return '9+';
}

/** Orders at or above the limit also need the CFO. */
export const needsCfo = (amount: number, highValueLimit: number): boolean =>
  amount >= highValueLimit;

/** Order of approval types in the heatmap. */
export const APPROVAL_TYPES: readonly ApprovalType[] = [
  'vendorInvoice',
  'paymentProposal',
  'journal',
  'purchaseOrder',
  'budgetRevision',
  'customerCreditNote',
  'assetDisposal',
];

export interface ApprovalHeatRow {
  readonly type: ApprovalType;
  /** Value waiting in each group, in the order of WAITING_GROUPS. */
  readonly amounts: Readonly<Record<WaitingGroup, number>>;
}

/** Approval value by type and waiting time. Only types with at least one item get a row. */
export function approvalHeat(approvals: readonly Approval[]): ApprovalHeatRow[] {
  return APPROVAL_TYPES.flatMap((type) => {
    const items = approvals.filter((a) => a.type === type);
    if (items.length === 0) return [];
    const amounts = Object.fromEntries(WAITING_GROUPS.map((g) => [g, 0])) as Record<
      WaitingGroup,
      number
    >;
    for (const a of items) amounts[waitingGroup(a.daysWaiting)] += a.amount;
    return [{ type, amounts }];
  });
}
