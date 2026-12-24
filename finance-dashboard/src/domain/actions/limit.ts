// Change the high-value limit. A prototype feature: in live use the limit comes from the D365
// workflow and changing it needs an admin right, so it is refused on live data.
import { t } from '@/i18n';
import { formatKwd } from '@/i18n/format';
import { asAmount, asFields } from './parse';
import type { ActionDefinition } from './types';

export interface LimitInput {
  readonly amount: number;
}

export const setLimit: ActionDefinition<LimitInput> = {
  type: 'setLimit',
  undoable: true,
  parse(input) {
    const amount = asAmount(asFields(input)?.amount);
    return amount === null ? null : { amount };
  },
  target: () => t('actions.limit.target'),
  check(input, ctx) {
    if (ctx.data.dataStatus.source !== 'sample') return t('actions.limit.live');
    if (input.amount <= 0) return t('actions.limit.positive');
    return input.amount === ctx.data.settings.highValueLimit
      ? t('actions.limit.same', { amount: formatKwd(input.amount) })
      : null;
  },
  describe(input, ctx) {
    const now = formatKwd(ctx.data.settings.highValueLimit);
    const next = formatKwd(input.amount);
    const result = t('actions.limit.result', { amount: next });
    return {
      title: t('actions.limit.title'),
      rows: [
        { label: t('actions.limit.now'), value: now },
        { label: t('actions.limit.new'), value: next },
      ],
      result,
      warning: null,
      logText: t('actions.limit.log', { now, next }),
    };
  },
  apply: (input, _ctx, state) => ({
    settings: { ...state.settings, highValueLimit: input.amount },
  }),
};
