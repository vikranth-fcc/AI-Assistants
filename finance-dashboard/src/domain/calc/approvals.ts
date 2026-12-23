import type { Approval, Role } from '@/domain/types';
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
