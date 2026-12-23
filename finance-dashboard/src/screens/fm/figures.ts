// Finished figures for the Finance Manager screen. Pure functions over loaded data.
import { addAgeing, outstanding, overdue } from '@/domain/calc/ageing';
import {
  approvalHeat,
  summarizeApprovals,
  waitingFor,
  type ApprovalHeatRow,
  type ApprovalSummary,
} from '@/domain/calc/approvals';
import { budgetStatus, budgetUsed, type BudgetStatus } from '@/domain/calc/budget';
import { closePercentage, openTasks } from '@/domain/calc/close';
import { ratio, sum } from '@/domain/calc/math';
import { approvalsHeadline, closeHeadline } from '@/domain/rules/headlines';
import type { Sentence } from '@/domain/rules/sentence';
import type {
  Ageing,
  Approval,
  BankAccount,
  CloseTask,
  DepartmentBudget,
  Month,
} from '@/domain/types';

export interface FmHeadline {
  readonly title: Sentence;
  readonly summary: ApprovalSummary;
  readonly heat: readonly ApprovalHeatRow[];
}

/** "11 approvals are waiting, 4 for more than 5 days", and the heatmap of what is waiting. */
export function fmHeadline(approvals: readonly Approval[]): FmHeadline {
  const mine = waitingFor('fm', approvals);
  const summary = summarizeApprovals(mine);
  return { title: approvalsHeadline(summary), summary, heat: approvalHeat(mine) };
}

export interface CloseFigures {
  readonly sentence: Sentence;
  readonly done: number;
  readonly open: number;
  readonly total: number;
  readonly percent: number | null;
  readonly openTasks: readonly CloseTask[];
}

export function closeFigures(tasks: readonly CloseTask[], month: Month): CloseFigures {
  const open = openTasks(tasks);
  return {
    sentence: closeHeadline(tasks, month),
    done: tasks.length - open.length,
    open: open.length,
    total: tasks.length,
    percent: closePercentage(tasks),
    openTasks: open,
  };
}

export interface FmKpis {
  readonly approvals: ApprovalSummary;
  readonly overdueReceivables: number;
  /** Share of all receivables that is overdue, or null without receivables. */
  readonly overdueReceivablesShare: number | null;
  readonly overduePayables: number;
  readonly overduePayablesShare: number | null;
  readonly bankBalance: number;
  readonly bankAccounts: number;
  readonly unreconciled: number;
  readonly unreconciledLimit: number;
}

export function fmKpis(
  approvals: readonly Approval[],
  ageing: readonly Ageing[],
  banks: readonly BankAccount[],
  unreconciledLimit: number,
): FmKpis {
  const receivables = addAgeing(ageing.map((a) => a.receivables));
  const payables = addAgeing(ageing.map((a) => a.payables));
  return {
    approvals: summarizeApprovals(waitingFor('fm', approvals)),
    overdueReceivables: overdue(receivables),
    overdueReceivablesShare: ratio(overdue(receivables), outstanding(receivables)),
    overduePayables: overdue(payables),
    overduePayablesShare: ratio(overdue(payables), outstanding(payables)),
    bankBalance: sum(banks.map((b) => b.balance)),
    bankAccounts: banks.length,
    unreconciled: sum(banks.map((b) => b.unreconciledLines)),
    unreconciledLimit,
  };
}

export interface BudgetRow {
  readonly department: string;
  readonly used: number | null;
  readonly status: BudgetStatus;
}

export const budgetRows = (budgets: readonly DepartmentBudget[]): BudgetRow[] =>
  budgets.map((b) => {
    const used = budgetUsed(b.used, b.budget);
    return { department: b.department, used, status: budgetStatus(used) };
  });
