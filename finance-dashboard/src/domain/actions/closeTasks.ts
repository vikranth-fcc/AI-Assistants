// Mark a period close task as done. This records the task only. Closing the period itself is
// blocked (blocked.ts) and stays in D365.
import type { CloseTask } from '@/domain/types';
import { dataText, t } from '@/i18n';
import { asFields, asId } from './parse';
import type { ActionContext, ActionDefinition } from './types';

export interface CloseTaskInput {
  readonly id: string;
}

/** Consolidation is the last task: it waits until every other task is done. */
const isConsolidation = (task: CloseTask) => task.name.trim().toLowerCase() === 'consolidation';

function taskOf(id: string, ctx: ActionContext): CloseTask {
  const task = ctx.data.closeTasks.find((c) => c.id === id);
  if (!task) throw new Error(`No close task ${id}`);
  return task;
}

export const completeCloseTask: ActionDefinition<CloseTaskInput> = {
  type: 'completeCloseTask',
  undoable: true,
  parse(input) {
    const id = asId(asFields(input)?.id);
    return id === null ? null : { id };
  },
  target: (input) => input.id,
  check(input, ctx) {
    if (ctx.role !== 'fm') return t('actions.close.fmOnly');
    const task = ctx.data.closeTasks.find((c) => c.id === input.id);
    if (!task) return t('actions.close.gone');
    if (task.done) return t('actions.close.alreadyDone', { task: task.name });
    if (isConsolidation(task) && ctx.data.closeTasks.some((c) => c !== task && !c.done)) {
      return t('actions.close.consolidationWaits');
    }
    return null;
  },
  describe(input, ctx) {
    const task = taskOf(input.id, ctx);
    const result = t('actions.close.result');
    return {
      title: t('actions.close.title', { task: task.name }),
      rows: [
        { label: t('actions.field.task'), value: dataText(task.name) },
        { label: t('actions.field.owner'), value: task.owner },
      ],
      result,
      warning: null,
      logText: `${dataText(task.name)}. ${result}`,
    };
  },
  apply: (input, _ctx, state) => ({
    closeTasks: state.closeTasks.map((c) =>
      c.id === input.id ? { ...c, done: true, daysLate: null, waitingFor: null } : c,
    ),
  }),
};
