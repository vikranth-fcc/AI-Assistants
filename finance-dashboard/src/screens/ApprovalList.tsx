import { LATE_AFTER_DAYS } from '@/domain/calc/approvals';
import type { Approval, Entity } from '@/domain/types';
import { t, tPlural } from '@/i18n';
import { formatThousands } from '@/i18n/format';
import { entityName } from './screenProps';

interface Props {
  readonly approvals: readonly Approval[];
  readonly entities: readonly Entity[];
}

/** Approvals as rows: type and party, amount, reference and waiting time. Read-only until step 6. */
export function ApprovalList({ approvals, entities }: Props) {
  return (
    <ul className="fd-rows">
      {approvals.map((a) => (
        <li key={a.id} className="fd-row">
          <span>
            {t('screen.approvalName', { type: t(`approvalTypes.${a.type}`), party: a.party })}
          </span>
          <span className="fd-row__amount">{formatThousands(a.amount, 1)}</span>
          <span className="fd-sub">
            {t('screen.reference', { id: a.id, entity: entityName(entities, a.entity) })}
          </span>
          <span
            className={
              a.daysWaiting > LATE_AFTER_DAYS
                ? 'fd-sub fd-row__amount fd-late'
                : 'fd-sub fd-row__amount'
            }
          >
            {tPlural('screen.waiting', a.daysWaiting, { count: String(a.daysWaiting) })}
          </span>
        </li>
      ))}
    </ul>
  );
}
