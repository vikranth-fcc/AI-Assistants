import { useState } from 'react';
import { Drawer } from '@/components/Drawer';
import { useDrawerOpener } from '@/components/drawerFocus';
import { isLate } from '@/domain/calc/approvals';
import type { Approval, Entity } from '@/domain/types';
import { ApprovalDetails } from '@/features/approvals/ApprovalDetails';
import { t, tPlural } from '@/i18n';
import { formatThousands } from '@/i18n/format';
import { entityName } from './screenProps';

interface Props {
  readonly approvals: readonly Approval[];
  readonly entities: readonly Entity[];
}

const nameOf = (a: Approval) =>
  t('screen.approvalName', { type: t(`approvalTypes.${a.type}`), party: a.party });

/** Approvals as rows: type and party, amount, reference and waiting time. Each opens its details. */
export function ApprovalList({ approvals, entities }: Props) {
  const [selected, setSelected] = useState<Approval | null>(null);
  return (
    <>
      <ul className="fd-rows">
        {approvals.map((a) => (
          <li key={a.id}>
            <ApprovalRow
              approval={a}
              entities={entities}
              onOpen={() => {
                setSelected(a);
              }}
            />
          </li>
        ))}
      </ul>
      <Drawer
        open={selected !== null}
        onClose={() => {
          setSelected(null);
        }}
        title={
          selected
            ? t('approval.drawerTitle', {
                type: t(`approvalTypes.${selected.type}`),
                id: selected.id,
              })
            : ''
        }
      >
        {selected && <ApprovalDetails approval={selected} entities={entities} />}
      </Drawer>
    </>
  );
}

function ApprovalRow({
  approval: a,
  entities,
  onOpen,
}: {
  readonly approval: Approval;
  readonly entities: readonly Entity[];
  readonly onOpen: () => void;
}) {
  const opener = useDrawerOpener();
  return (
    <button type="button" {...opener} className="fd-row fd-row--button fd-touch" onClick={onOpen}>
      <span>{nameOf(a)}</span>
      <span className="fd-row__amount">{formatThousands(a.amount, 1)}</span>
      <span className="fd-sub">
        {t('screen.reference', { id: a.id, entity: entityName(entities, a.entity) })}
      </span>
      <span className={isLate(a) ? 'fd-sub fd-row__amount fd-late' : 'fd-sub fd-row__amount'}>
        {tPlural('screen.waiting', a.daysWaiting, { count: String(a.daysWaiting) })}
      </span>
    </button>
  );
}
