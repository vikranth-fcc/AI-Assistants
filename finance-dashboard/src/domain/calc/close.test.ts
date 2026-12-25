import type { CloseTask } from '@/domain/types';
import { closePercentage, isPeriodClosed, lateTasks, openTasks } from './close';

const task = (done: boolean, daysLate: number | null = null): CloseTask => ({
  id: 'x',
  name: 'Task',
  owner: 'A',
  done,
  daysLate,
  waitingFor: null,
});

describe('close', () => {
  it('rounds finished ÷ all tasks to a whole percentage', () => {
    const tasks = [
      ...Array<CloseTask>(9).fill(task(true)),
      task(false, 8),
      task(false, 5),
      task(false),
    ];
    expect(closePercentage(tasks)).toBe(75);
    expect(closePercentage([task(true), task(true), task(false)])).toBe(67);
  });
  it('is null without tasks', () => {
    expect(closePercentage([])).toBeNull();
  });
  it('is 0 or 100 for one task', () => {
    expect(closePercentage([task(false)])).toBe(0);
    expect(closePercentage([task(true)])).toBe(100);
  });
  it('lists open and late tasks', () => {
    const tasks = [task(true), task(false, 3), task(false), task(false, 0)];
    expect(openTasks(tasks)).toHaveLength(3);
    expect(lateTasks(tasks)).toHaveLength(1);
  });
  it('is closed only when every task is done', () => {
    expect(isPeriodClosed([task(true)])).toBe(true);
    expect(isPeriodClosed([task(true), task(false)])).toBe(false);
    expect(isPeriodClosed([])).toBe(false);
  });
});
