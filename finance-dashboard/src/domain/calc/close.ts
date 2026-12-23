import type { CloseTask } from '@/domain/types';

/** Finished tasks ÷ all tasks, as a whole percentage (rounded, as the spec says). Null without tasks. */
export function closePercentage(tasks: readonly CloseTask[]): number | null {
  if (tasks.length === 0) return null;
  return Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100);
}

export const openTasks = (tasks: readonly CloseTask[]): CloseTask[] => tasks.filter((t) => !t.done);

export const lateTasks = (tasks: readonly CloseTask[]): CloseTask[] =>
  tasks.filter((t) => !t.done && t.daysLate !== null && t.daysLate > 0);

/** The period is closed only when every task is done. */
export const isPeriodClosed = (tasks: readonly CloseTask[]): boolean =>
  tasks.length > 0 && tasks.every((t) => t.done);
