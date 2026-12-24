import { Button } from '@fluentui/react-components';
import { useState } from 'react';
import { Facts } from '@/components/Facts';
import type { Approval, Entity } from '@/domain/types';
import { dataText, t, tPlural } from '@/i18n';
import { formatKwd } from '@/i18n/format';
import { entityName } from '@/screens/screenProps';
import './approvals.css';

interface Props {
  readonly approval: Approval;
  readonly entities: readonly Entity[];
}

/**
 * An approval without steps in this app: its details and a link to D365, where it is approved.
 * A payment proposal can only be opened, never approved.
 */
export function ApprovalDetails({ approval: a, entities }: Props) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Facts
        rows={[
          { label: t('approval.for'), value: dataText(a.party) },
          { label: t('screen.entity'), value: entityName(entities, a.entity) },
          { label: t('actions.field.amount'), value: formatKwd(a.amount) },
          { label: t('approval.description'), value: dataText(a.note) },
          { label: t('po.requestedBy'), value: a.requestedBy },
          {
            label: t('po.waiting'),
            value: tPlural('screen.days', a.daysWaiting, { count: String(a.daysWaiting) }),
          },
        ]}
      />
      {a.type === 'paymentProposal' && (
        <p className="fd-drawer-note">{t('approval.paymentNote')}</p>
      )}
      <div className="fd-actions">
        {/* The D365 address is built in step 13, from the live environment. */}
        <Button
          appearance="primary"
          className="fd-touch"
          onClick={() => {
            setOpened(true);
          }}
        >
          {t('approval.openInD365')}
        </Button>
      </div>
      <p role="status" className="fd-sub fd-drawer-note">
        {opened ? t('approval.d365Sample', { id: a.id }) : ''}
      </p>
    </>
  );
}
