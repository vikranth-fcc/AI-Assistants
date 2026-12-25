import { Button, Field, Textarea } from '@fluentui/react-components';
import { useCallback, useState } from 'react';
import { ActionReview } from '@/app/ActionReview';
import { useDataService } from '@/app/dataServiceContext';
import { useFocusOnReturn, useProposal } from '@/app/useProposal';
import { Drawer } from '@/components/Drawer';
import { useDrawerOpener } from '@/components/drawerFocus';
import { Facts } from '@/components/Facts';
import { Panel, type PanelSpan } from '@/components/Panel';
import { MESSAGE_MAX } from '@/domain/actions/invoices';
import { sum } from '@/domain/calc/math';
import { buyerMessage } from '@/domain/rules/buyerMessage';
import type { Entity, HeldInvoice, Scope } from '@/domain/types';
import { t, tPlural } from '@/i18n';
import { formatKwd, formatMoney, formatThousands } from '@/i18n/format';
import { SectionContent } from '@/screens/SectionContent';
import { entityName, scopeName } from '@/screens/screenProps';
import { useSection } from '@/screens/useSection';
import '@/features/approvals/approvals.css';

interface Props {
  readonly scope: Scope;
  readonly entities: readonly Entity[];
  readonly span: PanelSpan;
  readonly index: number;
}

/** Longest on hold first. */
const byDaysOnHold = (rows: readonly HeldInvoice[]) =>
  [...rows].sort((a, b) => b.daysOnHold - a.daysOnHold);

/** Invoices on hold, with the next step for each, for the AP Manager. */
export function HeldInvoicesPanel({ scope, entities, span, index }: Props) {
  const service = useDataService();
  const { entity, period } = scope;
  const [selected, setSelected] = useState<HeldInvoice | null>(null);
  const held = useSection(
    useCallback(
      () => service.getHeldInvoices({ entity, period }).then(byDaysOnHold),
      [service, entity, period],
    ),
  );
  const scopeText = scopeName(entities, entity);
  const description =
    held.status === 'ready' && held.data.length > 0
      ? tPlural('hold.summary', held.data.length, {
          count: String(held.data.length),
          amount: formatMoney(sum(held.data.map((x) => x.amount))),
          scope: scopeText,
        })
      : scopeText;

  return (
    <Panel
      title={t('screen.ap.invoicesOnHold')}
      description={description}
      span={span}
      index={index}
    >
      <SectionContent state={held} isEmpty={(x) => x.length === 0} empty={t('hold.empty')}>
        {(rows) => (
          <ul className="fd-rows">
            {rows.map((x) => (
              <li key={x.id}>
                <InvoiceRow
                  invoice={x}
                  entities={entities}
                  onOpen={() => {
                    setSelected(x);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </SectionContent>
      <Drawer
        open={selected !== null}
        onClose={() => {
          setSelected(null);
        }}
        title={selected ? t('hold.drawerTitle', { id: selected.id }) : ''}
      >
        {selected && (
          <InvoiceDetails
            key={selected.id}
            invoice={selected}
            entities={entities}
            onClose={() => {
              setSelected(null);
            }}
          />
        )}
      </Drawer>
    </Panel>
  );
}

function InvoiceRow({
  invoice: x,
  entities,
  onOpen,
}: {
  readonly invoice: HeldInvoice;
  readonly entities: readonly Entity[];
  readonly onOpen: () => void;
}) {
  const opener = useDrawerOpener();
  return (
    <button type="button" {...opener} className="fd-row fd-row--button fd-touch" onClick={onOpen}>
      <span>{x.vendor}</span>
      <span className="fd-row__amount">{formatThousands(x.amount, 1)}</span>
      <span className="fd-sub">
        {t('hold.rowRef', {
          id: x.id,
          entity: entityName(entities, x.entity),
          reason: t(`holdReasons.${x.reason}`),
        })}
      </span>
      <span className="fd-sub fd-row__amount">
        {tPlural('hold.days', x.daysOnHold, { count: String(x.daysOnHold) })}
      </span>
    </button>
  );
}

/** One invoice on hold: its facts, a message to the buyer and release. */
export function InvoiceDetails({
  invoice: x,
  entities,
  onClose,
}: {
  readonly invoice: HeldInvoice;
  readonly entities: readonly Entity[];
  readonly onClose: () => void;
}) {
  const proposal = useProposal();
  const formRef = useFocusOnReturn(proposal.review);
  const [message, setMessage] = useState(() => buyerMessage(x));
  return (
    <>
      <Facts
        rows={[
          { label: t('po.vendor'), value: x.vendor },
          { label: t('screen.entity'), value: entityName(entities, x.entity) },
          { label: t('actions.field.amount'), value: formatKwd(x.amount) },
          { label: t('hold.reason'), value: t(`holdReasons.${x.reason}`) },
          { label: t('hold.purchaseOrder'), value: x.purchaseOrder ?? t('hold.noPurchaseOrder') },
          { label: t('hold.buyer'), value: x.buyer },
          {
            label: t('hold.onHold'),
            value: tPlural('screen.days', x.daysOnHold, { count: String(x.daysOnHold) }),
          },
          { label: t('hold.nextStep'), value: t(`nextStep.${x.reason}`) },
        ]}
      />
      {proposal.review ? (
        <ActionReview review={proposal.review} onBack={proposal.clear} onClose={onClose} />
      ) : (
        <div className="fd-decision" ref={formRef}>
          <Field label={t('hold.message')}>
            <Textarea
              value={message}
              maxLength={MESSAGE_MAX}
              rows={8}
              resize="vertical"
              onChange={(_, data) => {
                setMessage(data.value);
              }}
            />
          </Field>
          <div className="fd-actions">
            <Button
              appearance="primary"
              className="fd-touch"
              disabledFocusable={proposal.busy}
              onClick={() => {
                proposal.propose('messageBuyer', { id: x.id, message });
              }}
            >
              {t('hold.reviewSend')}
            </Button>
            <Button
              className="fd-touch"
              disabledFocusable={proposal.busy}
              onClick={() => {
                proposal.propose('releaseInvoice', { id: x.id });
              }}
            >
              {t('hold.release')}
            </Button>
          </div>
          {proposal.refusal !== null && (
            <p role="alert" className="fd-refusal">
              {proposal.refusal}
            </p>
          )}
        </div>
      )}
    </>
  );
}
