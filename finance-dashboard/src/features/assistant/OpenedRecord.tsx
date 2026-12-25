import { useState } from 'react';
import { Drawer } from '@/components/Drawer';
import type { Audience } from '@/domain/rules/presentations';
import type { Approval, HeldInvoice, ReportId } from '@/domain/types';
import { ApprovalDetails } from '@/features/approvals/ApprovalDetails';
import { PurchaseOrderDetails } from '@/features/approvals/PurchaseOrderDetails';
import { DeckDialog } from '@/features/deck/DeckDialog';
import { newDeck, withAudience } from '@/features/deck/options';
import { EmailDetails } from '@/features/emails/EmailDetails';
import type { Mailbox, MailRow } from '@/features/emails/mailbox';
import { InvoiceDetails } from '@/features/invoices/HeldInvoicesPanel';
import { ReportDetails } from '@/features/reports/ReportDetails';
import { t } from '@/i18n';
import type { AssistantView } from './load';
import '@/features/approvals/approvals.css';
import '@/features/emails/emails.css';

/** Something the assistant opened. */
export type Opened =
  | { readonly kind: 'item'; readonly approval: Approval }
  | { readonly kind: 'invoice'; readonly invoice: HeldInvoice }
  | { readonly kind: 'email'; readonly row: MailRow; readonly mailbox: Mailbox }
  | { readonly kind: 'report'; readonly id: ReportId }
  | { readonly kind: 'deck'; readonly audience: Audience };

interface Props {
  readonly opened: Opened | null;
  readonly view: AssistantView;
  readonly onClose: () => void;
}

function titleOf(o: Exclude<Opened, { kind: 'deck' }>): string {
  switch (o.kind) {
    case 'item':
      return o.approval.stage === undefined
        ? t('approval.drawerTitle', {
            type: t(`approvalTypes.${o.approval.type}`),
            id: o.approval.id,
          })
        : t('po.drawerTitle', { id: o.approval.id });
    case 'invoice':
      return t('hold.drawerTitle', { id: o.invoice.id });
    case 'email':
      return o.row.analysis.email.subject;
    case 'report':
      return t(`reports.names.${o.id}`);
  }
}

/** Shows what the assistant opened, with the same details the screens use. */
export function OpenedRecord({ opened, view, onClose }: Props) {
  const record = opened === null || opened.kind === 'deck' ? null : opened;
  return (
    <>
      <Drawer
        open={record !== null}
        onClose={onClose}
        title={record ? titleOf(record) : ''}
        size={record?.kind === 'email' || record?.kind === 'report' ? 'wide' : 'medium'}
      >
        {record && <Details record={record} view={view} onClose={onClose} />}
      </Drawer>
      {opened?.kind === 'deck' && <Deck audience={opened.audience} view={view} onClose={onClose} />}
    </>
  );
}

function Details({
  record,
  view,
  onClose,
}: {
  readonly record: Exclude<Opened, { kind: 'deck' }>;
  readonly view: AssistantView;
  readonly onClose: () => void;
}) {
  const { entities, settings, status, scope } = view;
  switch (record.kind) {
    case 'item':
      return record.approval.stage === undefined ? (
        <ApprovalDetails approval={record.approval} entities={entities} />
      ) : (
        <PurchaseOrderDetails
          order={record.approval}
          entities={entities}
          settings={settings}
          onClose={onClose}
        />
      );
    case 'invoice':
      return <InvoiceDetails invoice={record.invoice} entities={entities} onClose={onClose} />;
    case 'email':
      return (
        <EmailDetails
          email={record.row.analysis.email}
          directory={record.mailbox.directory}
          outcome={record.row.outcome}
          today={status.asOf}
          aiEnabled={settings.aiEnabled}
          onClose={onClose}
        />
      );
    case 'report':
      return (
        <ReportDetails
          id={record.id}
          scope={scope}
          entities={entities}
          settings={settings}
          status={status}
        />
      );
  }
}

function Deck({
  audience,
  view,
  onClose,
}: {
  readonly audience: Audience;
  readonly view: AssistantView;
  readonly onClose: () => void;
}) {
  const [deck, setDeck] = useState(() => withAudience(newDeck(view.scope), audience));
  return (
    <DeckDialog
      open
      deck={deck}
      onChange={setDeck}
      entities={view.entities}
      settings={view.settings}
      status={view.status}
      onClose={onClose}
    />
  );
}
