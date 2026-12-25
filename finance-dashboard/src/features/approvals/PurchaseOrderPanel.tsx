import { useCallback, useState } from 'react';
import { useDataService } from '@/app/dataServiceContext';
import { Drawer } from '@/components/Drawer';
import { useDrawerOpener } from '@/components/drawerFocus';
import { Panel } from '@/components/Panel';
import { approvalSteps, isLate } from '@/domain/calc/approvals';
import { sum } from '@/domain/calc/math';
import type { Approval, Entity, Role, Scope, Settings } from '@/domain/types';
import { t, tPlural } from '@/i18n';
import { formatMoney, formatThousands } from '@/i18n/format';
import { SectionContent } from '@/screens/SectionContent';
import { entityName } from '@/screens/screenProps';
import { useSection } from '@/screens/useSection';
import { orderLists } from './orders';
import { PurchaseOrderDetails } from './PurchaseOrderDetails';
import './approvals.css';

interface Props {
  readonly role: Role;
  readonly scope: Scope;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly index: number;
}

export function PurchaseOrderPanel({ role, scope, entities, settings, index }: Props) {
  const service = useDataService();
  const { entity, period } = scope;
  const [selected, setSelected] = useState<Approval | null>(null);
  const lists = useSection(
    useCallback(
      () => service.getApprovals({ entity, period }).then((a) => orderLists(role, a)),
      [service, entity, period, role],
    ),
  );
  const limit = formatMoney(settings.highValueLimit);
  const description =
    lists.status === 'ready'
      ? `${
          lists.data.mine.length === 0
            ? t('po.summaryNone')
            : tPlural('po.summary', lists.data.mine.length, {
                count: String(lists.data.mine.length),
                amount: formatMoney(sum(lists.data.mine.map((a) => a.amount))),
              })
        } ${t('po.cfoLimit', { limit })}`
      : t('po.cfoLimit', { limit });

  const list = (orders: readonly Approval[], empty: string) =>
    orders.length === 0 ? (
      <p className="fd-sub fd-section-note">{empty}</p>
    ) : (
      <ul className="fd-rows">
        {orders.map((a) => (
          <li key={a.id}>
            <OrderRow
              order={a}
              entities={entities}
              limit={settings.highValueLimit}
              onOpen={() => {
                setSelected(a);
              }}
            />
          </li>
        ))}
      </ul>
    );

  return (
    <Panel title={t('screen.purchaseOrders')} description={description} index={index}>
      <SectionContent state={lists}>
        {(l) => (
          <div className="fd-po">
            <div>
              <h3 className="fd-po__heading">{t('po.waitingForYou')}</h3>
              {list(l.mine, t('po.upToDate'))}
            </div>
            <div>
              <h3 className="fd-po__heading">{t('po.withOthers')}</h3>
              {list(l.others, t('po.noneWithOthers'))}
            </div>
          </div>
        )}
      </SectionContent>
      <Drawer
        open={selected !== null}
        onClose={() => {
          setSelected(null);
        }}
        title={selected ? t('po.drawerTitle', { id: selected.id }) : ''}
      >
        {selected && (
          <PurchaseOrderDetails
            key={selected.id}
            order={selected}
            entities={entities}
            settings={settings}
            onClose={() => {
              setSelected(null);
            }}
          />
        )}
      </Drawer>
    </Panel>
  );
}

interface RowProps {
  readonly order: Approval;
  readonly entities: readonly Entity[];
  readonly limit: number;
  readonly onOpen: () => void;
}

function OrderRow({ order: a, entities, limit, onOpen }: RowProps) {
  const opener = useDrawerOpener();
  return (
    <button type="button" {...opener} className="fd-row fd-row--button fd-touch" onClick={onOpen}>
      <span className="fd-row__name">{a.party}</span>
      <span className="fd-row__amount">{formatThousands(a.amount, 1)}</span>
      <span className="fd-sub">
        {t('po.rowRef', { id: a.id, entity: entityName(entities, a.entity), note: a.note })}
      </span>
      <span className={isLate(a) ? 'fd-sub fd-row__amount fd-late' : 'fd-sub fd-row__amount'}>
        {tPlural('screen.waiting', a.daysWaiting, { count: String(a.daysWaiting) })}
      </span>
      {a.stage !== undefined && <StepChips amount={a.amount} stage={a.stage} limit={limit} />}
    </button>
  );
}

export function StepChips({
  amount,
  stage,
  limit,
}: {
  readonly amount: number;
  readonly stage: Role;
  readonly limit: number;
}) {
  return (
    <span className="fd-steps">
      {approvalSteps(amount, stage, limit).map((s) => (
        <span key={s.role} className="fd-steps__step" data-status={s.status}>
          {t(`steps.${s.status}`, { role: t(`steps.${s.role}`) })}
        </span>
      ))}
    </span>
  );
}
