// Draft a journal. The draft stays a draft: a person checks and posts it in D365. Posting is
// blocked (blocked.ts) and there is no code for it.
import type { EntityCode } from '@/domain/types';
import { t } from '@/i18n';
import { formatKwd } from '@/i18n/format';
import { asAmount, asFields, asText } from './parse';
import type { ActionDefinition } from './types';

export const ACCOUNT_MAX = 80;
export const DESCRIPTION_MAX = 200;

export interface DraftJournalInput {
  readonly entity: EntityCode;
  readonly debit: string;
  readonly credit: string;
  readonly amount: number;
  readonly description: string;
}

const ENTITIES: readonly string[] = ['KW', 'SA', 'AE', 'QA'];

const line = (v: DraftJournalInput) =>
  t('actions.journal.log', {
    entity: v.entity,
    debit: v.debit,
    credit: v.credit,
    amount: formatKwd(v.amount),
  });

export const draftJournal: ActionDefinition<DraftJournalInput> = {
  type: 'draftJournal',
  undoable: true,
  parse(input) {
    const f = asFields(input);
    const entity = asText(f?.entity);
    const debit = asText(f?.debit)?.trim();
    const credit = asText(f?.credit)?.trim();
    const amount = asAmount(f?.amount);
    const description = asText(f?.description ?? '')?.trim();
    if (entity === null || !ENTITIES.includes(entity) || amount === null) return null;
    if (debit === undefined || credit === undefined || description === undefined) return null;
    return { entity: entity as EntityCode, debit, credit, amount, description };
  },
  target: () => t('actions.journal.target'),
  check(v, ctx) {
    if (ctx.role === 'ap') return t('actions.journal.notAp');
    if (!ctx.data.userContext.entities.includes(v.entity)) return t('actions.journal.noEntity');
    if (v.debit === '' || v.credit === '') return t('actions.journal.accounts');
    if (v.debit.toLowerCase() === v.credit.toLowerCase()) return t('actions.journal.sameAccount');
    if (v.debit.length > ACCOUNT_MAX || v.credit.length > ACCOUNT_MAX) {
      return t('actions.journal.accountTooLong', { max: String(ACCOUNT_MAX) });
    }
    if (v.description.length > DESCRIPTION_MAX) {
      return t('actions.journal.descriptionTooLong', { max: String(DESCRIPTION_MAX) });
    }
    return v.amount > 0 ? null : t('actions.journal.amount');
  },
  describe(v) {
    const result = t('actions.journal.result');
    return {
      title: t('actions.journal.title'),
      rows: [
        { label: t('screen.entity'), value: v.entity },
        { label: t('actions.journal.debit'), value: v.debit },
        { label: t('actions.journal.credit'), value: v.credit },
        { label: t('actions.field.amount'), value: formatKwd(v.amount) },
        ...(v.description === ''
          ? []
          : [{ label: t('approval.description'), value: v.description }]),
      ],
      result,
      warning: null,
      logText: `${line(v)}. ${result}`,
    };
  },
  apply: (v, ctx, state) => ({
    draftJournals: [
      ...state.draftJournals,
      { ...v, id: `DRAFT-${String(state.draftJournals.length + 1)}`, role: ctx.role },
    ],
  }),
};
