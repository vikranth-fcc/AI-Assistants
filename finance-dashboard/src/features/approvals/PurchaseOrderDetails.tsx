import { Button, Field, Textarea } from '@fluentui/react-components';
import { useCallback, useState } from 'react';
import { ActionReview } from '@/app/ActionReview';
import { useActions } from '@/app/actionsContext';
import { useDataService } from '@/app/dataServiceContext';
import { useFocusOnReturn, useProposal } from '@/app/useProposal';
import { DataTable } from '@/components/DataTable';
import { Facts } from '@/components/Facts';
import { COMMENT_MAX, decisionInput } from '@/domain/actions/decide';
import { approvalSteps, canActOn } from '@/domain/calc/approvals';
import { orderOverBudget, orderTotal, remainingBudget } from '@/domain/calc/budget';
import type { Approval, Entity, Settings } from '@/domain/types';
import { dataText, t, tPlural } from '@/i18n';
import { formatKwd, formatNumber } from '@/i18n/format';
import { SectionContent } from '@/screens/SectionContent';
import { entityName } from '@/screens/screenProps';
import { useSection } from '@/screens/useSection';

interface Props {
  /** The order as the user saw it in the list. */
  readonly order: Approval;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly onClose: () => void;
}

const STEP_STATUS = {
  approved: 'po.stepApproved',
  waiting: 'po.stepWaiting',
  next: 'po.stepNext',
} as const;

/** Vendor, lines, remaining budget and approval steps, and approve or reject at the user's step. */
export function PurchaseOrderDetails({ order, entities, settings, onClose }: Props) {
  const service = useDataService();
  const details = useSection(
    useCallback(async () => {
      const [detail, budgets] = await Promise.all([
        service.getPurchaseOrder(order.id),
        service.getBudgets({ entity: 'all', period: 'month' }),
      ]);
      const budget = budgets.find((b) => b.department === detail.department) ?? null;
      const left = budget ? remainingBudget(budget.used, budget.budget) : null;
      return { detail, left, over: left === null ? 0 : orderOverBudget(order.amount, left) };
    }, [service, order.id, order.amount]),
  );
  const stage = order.stage;

  return (
    <>
      <SectionContent state={details}>
        {({ detail, left, over }) => (
          <>
            <Facts
              rows={[
                { label: t('po.vendor'), value: order.party },
                { label: t('screen.entity'), value: entityName(entities, order.entity) },
                { label: t('actions.field.amount'), value: formatKwd(order.amount) },
                { label: t('po.purpose'), value: dataText(order.note) },
                { label: t('po.requestedBy'), value: order.requestedBy },
                {
                  label: t('po.waiting'),
                  value: tPlural('screen.days', order.daysWaiting, {
                    count: String(order.daysWaiting),
                  }),
                },
                {
                  label: t('po.budget'),
                  value:
                    left === null
                      ? dataText(detail.department)
                      : t('po.budgetLeft', {
                          department: detail.department,
                          left: formatKwd(left),
                        }),
                },
              ]}
            />
            {left !== null &&
              (over > 0 ? (
                <p className="fd-alert" role="note">
                  {t('po.overBudget', {
                    amount: formatKwd(over),
                    department: detail.department,
                  })}
                </p>
              ) : (
                <p className="fd-good-note">{t('po.withinBudget')}</p>
              ))}
            <h3 className="fd-drawer-heading">{t('po.lines')}</h3>
            <DataTable
              caption={t('po.lines')}
              captionHidden
              columns={[
                { id: 'item', header: t('po.item'), cell: (l) => dataText(l.item) },
                {
                  id: 'quantity',
                  header: t('po.quantity'),
                  numeric: true,
                  cell: (l) => formatNumber(l.quantity, 0),
                },
                {
                  id: 'price',
                  header: t('po.unitPrice'),
                  numeric: true,
                  cell: (l) => formatNumber(l.unitPrice, 0),
                },
                {
                  id: 'total',
                  header: t('po.total'),
                  numeric: true,
                  cell: (l) => formatNumber(orderTotal([l]), 0),
                },
              ]}
              rows={detail.lines}
              rowKey={(l) => l.item}
              empty={t('po.noLines')}
            />
          </>
        )}
      </SectionContent>
      {stage !== undefined && (
        <>
          <h3 className="fd-drawer-heading">{t('steps.label')}</h3>
          <DataTable
            caption={t('steps.label')}
            captionHidden
            columns={[
              { id: 'step', header: t('po.step'), cell: (s) => s.step },
              { id: 'status', header: t('po.status'), cell: (s) => s.status },
            ]}
            rows={[
              {
                step: t('po.submittedBy', { name: order.requestedBy }),
                status: t('po.stepDone'),
              },
              ...approvalSteps(order.amount, stage, settings.highValueLimit).map((s) => ({
                step: t(`roles.${s.role}`),
                status: t(STEP_STATUS[s.status]),
              })),
            ]}
            rowKey={(s) => s.step}
            empty=""
          />
        </>
      )}
      <Decision order={order} settings={settings} onClose={onClose} />
    </>
  );
}

function Decision({
  order,
  settings,
  onClose,
}: {
  readonly order: Approval;
  readonly settings: Settings;
  readonly onClose: () => void;
}) {
  const actions = useActions();
  const proposal = useProposal();
  const formRef = useFocusOnReturn(proposal.review);
  const [comment, setComment] = useState('');

  if (!canActOn(actions.role, order, settings.highValueLimit)) {
    return order.stage === undefined ? null : (
      <p className="fd-sub fd-drawer-note">
        {t('po.viewOnly', { role: t(`roles.${order.stage}`) })}
      </p>
    );
  }
  if (proposal.review) {
    return <ActionReview review={proposal.review} onBack={proposal.clear} onClose={onClose} />;
  }
  return (
    <div className="fd-decision" ref={formRef}>
      <Field label={t('po.comment')}>
        <Textarea
          value={comment}
          maxLength={COMMENT_MAX}
          rows={3}
          resize="vertical"
          onChange={(_, data) => {
            setComment(data.value);
          }}
        />
      </Field>
      <div className="fd-actions">
        <Button
          appearance="primary"
          className="fd-touch"
          disabledFocusable={proposal.busy}
          onClick={() => {
            proposal.propose('approve', decisionInput(order, comment));
          }}
        >
          {t('po.approve')}
        </Button>
        <Button
          className="fd-touch"
          disabledFocusable={proposal.busy}
          onClick={() => {
            proposal.propose('reject', decisionInput(order, comment));
          }}
        >
          {t('po.reject')}
        </Button>
      </div>
      {proposal.refusal !== null && (
        <p role="alert" className="fd-refusal">
          {proposal.refusal}
        </p>
      )}
    </div>
  );
}
