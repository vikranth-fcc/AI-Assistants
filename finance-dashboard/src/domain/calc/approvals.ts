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

/**
 * The approval steps of a purchase order: AP Manager and Finance Manager, then the CFO at or
 * above the limit. An order already with the CFO keeps that step when the limit changes.
 */
export function approvalPath(amount: number, stage: Role, highValueLimit: number): Role[] {
  return needsCfo(amount, highValueLimit) || stage === 'cfo' ? ['ap', 'fm', 'cfo'] : ['ap', 'fm'];
}

/** The step after the current one, or null when the current step is the last. */
export function nextStep(amount: number, stage: Role, highValueLimit: number): Role | null {
  const path = approvalPath(amount, stage, highValueLimit);
  return path[path.indexOf(stage) + 1] ?? null;
}

export type StepStatus = 'approved' | 'waiting' | 'next';

/** Each step of the path with its status. */
export function approvalSteps(
  amount: number,
  stage: Role,
  highValueLimit: number,
): { readonly role: Role; readonly status: StepStatus }[] {
  const path = approvalPath(amount, stage, highValueLimit);
  const current = path.indexOf(stage);
  return path.map((role, i) => ({
    role,
    status: i < current ? 'approved' : i === current ? 'waiting' : 'next',
  }));
}

/**
 * Whether a role may act on an approval. Purchase orders: only at the role's step. Other items:
 * the Finance Manager all of them, the CFO those at or above the limit, the AP Manager vendor
 * invoices. D365 decides in live use; this only shapes what the app offers.
 */
export function canActOn(role: Role, a: Approval, highValueLimit: number): boolean {
  if (a.stage !== undefined) return a.stage === role;
  if (role === 'fm') return true;
  if (role === 'cfo') return a.amount >= highValueLimit;
  return a.type === 'vendorInvoice';
}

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
