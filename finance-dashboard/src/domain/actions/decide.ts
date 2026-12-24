// Approve and reject. Both work on purchase orders and on other approvals. Payment proposals are
// refused earlier, in blocked.ts.
import { canActOn, nextStep } from '@/domain/calc/approvals';
import type { Approval, Role } from '@/domain/types';
import { dataText, listText, t } from '@/i18n';
import { formatKwd } from '@/i18n/format';
import { asAmount, asFields, asId, asRole, asText } from './parse';
import type { ActionContext, ActionDefinition, ChangeSummary } from './types';

export const COMMENT_MAX = 400;

export interface DecisionInput {
  readonly id: string;
  readonly comment: string;
  /** What the user saw when they reviewed the item. A change since then refuses the action. */
  readonly reviewed: { readonly stage: Role | null; readonly amount: number };
}

/** The input for a decision on this item, as the user sees it now. */
export const decisionInput = (a: Approval, comment: string): DecisionInput => ({
  id: a.id,
  comment,
  reviewed: { stage: a.stage ?? null, amount: a.amount },
});

function parse(input: unknown): DecisionInput | null {
  const f = asFields(input);
  const reviewed = asFields(f?.reviewed);
  const id = asId(f?.id);
  const comment = asText(f?.comment ?? '');
  const amount = asAmount(reviewed?.amount);
  const rawStage = reviewed?.stage;
  const stage = rawStage === null ? null : asRole(rawStage);
  if (id === null || comment === null || amount === null) return null;
  // A stage that is there must be a role; null means the item has no approval steps.
  if (rawStage !== null && stage === null) return null;
  return { id, comment, reviewed: { stage, amount } };
}

const roleText = (role: Role) => t(`roles.${role}`);
const typeText = (a: Approval) => t(`approvalTypes.${a.type}`);

function check(kind: 'approve' | 'reject', input: DecisionInput, ctx: ActionContext) {
  const { approvals, settings, userContext } = ctx.data;
  const item = approvals.find((a) => a.id === input.id);
  if (!item) return t('actions.decide.gone', { id: input.id });
  if ((item.stage ?? null) !== input.reviewed.stage || item.amount !== input.reviewed.amount) {
    return item.stage === undefined
      ? t('actions.decide.changed', { id: item.id, amount: formatKwd(item.amount) })
      : t('actions.decide.changedOrder', {
          id: item.id,
          amount: formatKwd(item.amount),
          role: roleText(item.stage),
        });
  }
  if (!canActOn(ctx.role, item, settings.highValueLimit)) {
    return item.stage !== undefined
      ? t('actions.decide.notYourStep', { id: item.id, role: roleText(item.stage) })
      : t('actions.decide.notYours', { id: item.id });
  }
  if (item.requestedBy === userContext.displayName) {
    return t('actions.decide.ownRequest', { id: item.id });
  }
  const comment = input.comment.trim();
  if (comment.length > COMMENT_MAX) {
    return t('actions.decide.commentTooLong', { max: String(COMMENT_MAX) });
  }
  if (kind === 'reject' && comment === '') return t('actions.reject.needsComment', { id: item.id });
  return null;
}

/** Only called after check has passed, so the item exists. */
function itemOf(input: DecisionInput, ctx: ActionContext): Approval {
  const item = ctx.data.approvals.find((a) => a.id === input.id);
  if (!item) throw new Error(`No approval ${input.id}`);
  return item;
}

function approveResult(item: Approval, ctx: ActionContext): string {
  if (item.stage === undefined) return t('actions.approve.resultOther');
  const next = nextStep(item.amount, item.stage, ctx.data.settings.highValueLimit);
  return next === null
    ? t('actions.approve.resultComplete')
    : t('actions.approve.resultNext', { role: roleText(next) });
}

function describe(kind: 'approve' | 'reject', input: DecisionInput, ctx: ActionContext) {
  const item = itemOf(input, ctx);
  const comment = input.comment.trim();
  const rows = [
    {
      label: t('actions.field.item'),
      value: t('approval.drawerTitle', { type: typeText(item), id: item.id }),
    },
    { label: t('actions.field.for'), value: dataText(item.party) },
    { label: t('actions.field.amount'), value: formatKwd(item.amount) },
    ...(comment === '' ? [] : [{ label: t('actions.field.comment'), value: comment }]),
  ];
  const result =
    kind === 'approve'
      ? approveResult(item, ctx)
      : t('actions.reject.result', { requester: item.requestedBy });
  return {
    title: t(`actions.${kind}.title`, { type: typeText(item).toLowerCase(), id: item.id }),
    rows,
    result,
    warning: null,
    logText: `${listText([item.party, formatKwd(item.amount)])}. ${result}`,
  } satisfies ChangeSummary;
}

export const approve: ActionDefinition<DecisionInput> = {
  type: 'approve',
  undoable: true,
  parse,
  target: (input) => input.id,
  check: (input, ctx) => check('approve', input, ctx),
  describe: (input, ctx) => describe('approve', input, ctx),
  apply(input, ctx, state) {
    const item = itemOf(input, ctx);
    const next =
      item.stage === undefined
        ? null
        : nextStep(item.amount, item.stage, state.settings.highValueLimit);
    // The next approver has just received it, so its waiting time starts again.
    const approvals = state.approvals.flatMap((a) =>
      a.id !== item.id ? [a] : next === null ? [] : [{ ...a, stage: next, daysWaiting: 0 }],
    );
    return { approvals };
  },
};

export const reject: ActionDefinition<DecisionInput> = {
  type: 'reject',
  undoable: true,
  parse,
  target: (input) => input.id,
  check: (input, ctx) => check('reject', input, ctx),
  describe: (input, ctx) => describe('reject', input, ctx),
  // Rejection returns the item to the requester, so it leaves every approval list.
  apply: (input, _ctx, state) => ({ approvals: state.approvals.filter((a) => a.id !== input.id) }),
};
