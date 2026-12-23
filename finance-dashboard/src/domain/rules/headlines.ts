// Headlines for the Finance Manager and AP Manager screens. Rules and templates, no AI.
import { LATE_AFTER_DAYS, type ApprovalSummary } from '@/domain/calc/approvals';
import { shareOnHold, totalDue } from '@/domain/calc/payables';
import type { CloseTask, DueAmounts, HeldInvoice, Month } from '@/domain/types';
import { count, money, month, percent, text, type Sentence } from './sentence';

/** "{n} approvals are waiting, {m} for more than 5 days." */
export function approvalsHeadline(s: ApprovalSummary): Sentence {
  if (s.count === 0) return { key: 'rules.approvals.none', values: {} };
  return {
    key: 'rules.approvals.waiting',
    count: s.count,
    values: { late: count(s.late), days: count(LATE_AFTER_DAYS) },
  };
}

/** Late close tasks hold up the consolidation. */
export function closeHeadline(tasks: readonly CloseTask[], period: Month): Sentence {
  const late = tasks.filter((t) => !t.done && t.daysLate !== null && t.daysLate > 0).length;
  if (late > 0) return { key: 'rules.close.late', count: late, values: { month: month(period) } };
  if (tasks.length > 0 && tasks.every((t) => t.done)) {
    return { key: 'rules.close.allDone', values: { month: month(period) } };
  }
  return { key: 'rules.close.noneLate', values: {} };
}

/** "{amount} of overdue payables is on hold." */
export function payablesHeadline(overdue: DueAmounts): Sentence {
  if (totalDue(overdue) === 0) return { key: 'rules.payables.nothingOverdue', values: {} };
  if (overdue.onHold === 0) return { key: 'rules.payables.noneOnHold', values: {} };
  return { key: 'rules.payables.onHold', values: { amount: money(overdue.onHold) } };
}

/** "That is {share} of the {overdue} overdue." Null when nothing is overdue. */
export function payablesShare(overdue: DueAmounts): Sentence | null {
  const share = shareOnHold(overdue);
  if (share === null) return null;
  return {
    key: 'rules.payables.share',
    values: { share: percent(share, 0), overdue: money(totalDue(overdue)) },
  };
}

/** "The oldest hold is {id} from {vendor}, at {n} days." */
export function oldestHoldSentence(oldest: HeldInvoice | null): Sentence {
  if (oldest === null) return { key: 'rules.payables.noHolds', values: {} };
  return {
    key: 'rules.payables.oldest',
    count: oldest.daysOnHold,
    values: { id: text(oldest.id), vendor: text(oldest.vendor) },
  };
}
