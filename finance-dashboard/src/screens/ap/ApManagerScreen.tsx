import { useCallback } from 'react';
import { ApprovalDaysChart } from '@/charts/ApprovalDaysChart';
import { HoldReasonsChart } from '@/charts/HoldReasonsChart';
import { PaymentsDueChart } from '@/charts/PaymentsDueChart';
import { useDataService } from '@/app/dataServiceContext';
import { HeadlineArea } from '@/components/HeadlineArea';
import { KpiRow, KpiTile } from '@/components/KpiTile';
import { Panel, PanelGrid } from '@/components/Panel';
import { holdsByReason } from '@/domain/calc/payables';
import { PurchaseOrderPanel } from '@/features/approvals/PurchaseOrderPanel';
import { HeldInvoicesPanel } from '@/features/invoices/HeldInvoicesPanel';
import { EmailsPanel } from '@/features/emails/EmailsPanel';
import { ReportsPanel } from '@/features/reports/ReportsPanel';
import { t, tPlural } from '@/i18n';
import { formatDate, formatDays, formatMoney, formatNumber, formatPercent } from '@/i18n/format';
import { renderSentence } from '@/i18n/sentence';
import { ApprovalList } from '../ApprovalList';
import { PartyTable } from '../PartyTable';
import { Placeholder } from '../Placeholder';
import { SectionContent } from '../SectionContent';
import { largestFirst } from '../sharedFigures';
import { entityName, scopeName, type ScreenProps } from '../screenProps';
import { useSection } from '../useSection';
import { apHeadline, apKpis, invoicesWaiting, nextRun } from './figures';

const VENDORS_SHOWN = 6;

export function ApManagerScreen({ scope, entities, settings, status }: ScreenProps) {
  const service = useDataService();
  const { entity, period } = scope;
  const { reportingMonth, targets } = settings;

  const headline = useSection(
    useCallback(async () => {
      const q = { entity, period };
      const [due, held] = await Promise.all([
        service.getPaymentsDue(q),
        service.getHeldInvoices(q),
      ]);
      return apHeadline(due, held);
    }, [service, entity, period]),
  );
  const run = useSection(
    useCallback(async () => {
      const q = { entity, period };
      const [runs, approvals] = await Promise.all([
        service.getPaymentRuns(q),
        service.getApprovals(q),
      ]);
      return nextRun(runs, approvals);
    }, [service, entity, period]),
  );
  const kpis = useSection(
    useCallback(async () => {
      const q = { entity, period };
      const [due, ageing, held, cycle, results] = await Promise.all([
        service.getPaymentsDue(q),
        service.getAgeing(q),
        service.getHeldInvoices(q),
        service.getInvoiceCycle(),
        service.getResults(q),
      ]);
      return apKpis({ due, ageing, held, cycle, results, asOf: status.asOf, reportingMonth });
    }, [service, entity, period, status.asOf, reportingMonth]),
  );
  const reasons = useSection(
    useCallback(
      () => service.getHeldInvoices({ entity, period }).then(holdsByReason),
      [service, entity, period],
    ),
  );
  const cycle = useSection(useCallback(() => service.getInvoiceCycle(), [service]));
  const waiting = useSection(
    useCallback(
      () => service.getApprovals({ entity, period }).then(invoicesWaiting),
      [service, entity, period],
    ),
  );
  const vendors = useSection(
    useCallback(
      () =>
        service.getOverdueVendors({ entity, period }).then((v) => largestFirst(v, VENDORS_SHOWN)),
      [service, entity, period],
    ),
  );

  const scopeText = scopeName(entities, entity);
  const title = headline.status === 'ready' ? renderSentence(headline.data.title) : t('roles.ap');

  return (
    <>
      <HeadlineArea
        title={title}
        summary={
          <SectionContent state={headline}>
            {(h) => (
              <p>
                {[h.share, h.oldest]
                  .flatMap((s) => (s === null ? [] : [renderSentence(s)]))
                  .join(' ')}
              </p>
            )}
          </SectionContent>
        }
        main={
          <>
            <h2 className="fd-side-title">{t('charts.due.title')}</h2>
            <p className="fd-sub">{t('screen.unitScope', { scope: scopeText })}</p>
            <SectionContent state={headline}>
              {(h) => <PaymentsDueChart columns={h.columns} surface="hero" />}
            </SectionContent>
          </>
        }
        side={
          <>
            <h2 className="fd-side-title">{t('screen.ap.nextRun')}</h2>
            <SectionContent state={run} isEmpty={(r) => r === null} empty={t('screen.ap.noRun')}>
              {(r) =>
                r && (
                  <>
                    <p className="fd-sub">
                      {t('screen.reference', {
                        id: r.run.id,
                        entity: entityName(entities, r.run.entity),
                      })}
                    </p>
                    <p className="fd-run__amount">{formatMoney(r.run.amount)}</p>
                    <ul className="fd-rows">
                      {[
                        [t('screen.ap.vendors'), String(r.run.vendorCount)],
                        [t('screen.ap.proposal'), doneText(r.run.proposalCreated)],
                        [t('screen.ap.bankChecked'), doneText(r.run.bankDetailsChecked)],
                        [
                          t('screen.ap.approval'),
                          r.approval === null
                            ? t('screen.ap.notWaiting')
                            : tPlural('screen.waiting', r.approval.daysWaiting, {
                                count: String(r.approval.daysWaiting),
                              }),
                        ],
                      ].map(([label, value]) => (
                        <li key={label} className="fd-row">
                          <span>{label}</span>
                          <span className="fd-row__amount">{value}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )
              }
            </SectionContent>
          </>
        }
      />

      <section aria-label={t('screen.keyFigures')}>
        <SectionContent state={kpis}>
          {(k) => (
            <KpiRow>
              <KpiTile
                index={1}
                label={t('screen.ap.overduePayables')}
                value={k.overdue}
                format={formatMoney}
                detail={
                  k.overdueShare === null
                    ? undefined
                    : t('screen.fm.ofPayables', {
                        share: formatPercent(k.overdueShare, { decimals: 0 }),
                      })
                }
              />
              <KpiTile
                index={2}
                label={t('screen.ap.dueWeekOf', { date: formatDate(k.nextWeek) })}
                value={k.dueNextWeekTotal}
                format={formatMoney}
                status={
                  k.dueNextWeek.onHold > 0
                    ? {
                        tone: 'bad',
                        text: t('screen.ap.onHold', { amount: formatMoney(k.dueNextWeek.onHold) }),
                      }
                    : { tone: 'good', text: t('screen.ap.nothingOnHold') }
                }
              />
              <KpiTile
                index={3}
                label={t('screen.ap.exceptions')}
                value={k.exceptions}
                format={(v) => String(Math.round(v))}
                detail={t('screen.ap.inTotal', { amount: formatMoney(k.exceptionsValue) })}
              />
              <KpiTile
                index={4}
                label={t('screen.ap.daysToApprove')}
                value={k.daysToApprove}
                format={(v) => formatNumber(v, 1)}
                detail={t('screen.ap.allEntitiesTarget', {
                  target: String(targets.daysToApproveInvoice),
                })}
                {...(k.daysToApprove === null
                  ? {}
                  : {
                      status:
                        k.daysToApprove > targets.daysToApproveInvoice
                          ? { tone: 'bad' as const, text: t('screen.aboveTarget') }
                          : { tone: 'good' as const, text: t('screen.withinTarget') },
                    })}
              />
              <KpiTile
                index={5}
                label={t('screen.daysToPay')}
                value={k.daysToPay}
                format={formatDays}
                detail={t('screen.target', { target: String(targets.daysToPay) })}
              />
            </KpiRow>
          )}
        </SectionContent>
      </section>

      <PanelGrid>
        <PurchaseOrderPanel
          role="ap"
          scope={scope}
          entities={entities}
          settings={settings}
          index={1}
        />
        <HeldInvoicesPanel scope={scope} entities={entities} span={7} index={2} />
        <EmailsPanel settings={settings} status={status} span={5} index={3} />
        <Panel
          title={t('charts.holds.title')}
          description={t('screen.unitScope', { scope: scopeText })}
          span={5}
          index={4}
        >
          <SectionContent state={reasons}>{(r) => <HoldReasonsChart reasons={r} />}</SectionContent>
        </Panel>
        <Panel
          title={t('charts.cycle.title')}
          description={t('screen.ap.cycleNote')}
          span={7}
          index={5}
        >
          <SectionContent state={cycle}>
            {(c) => <ApprovalDaysChart months={c} target={targets.daysToApproveInvoice} />}
          </SectionContent>
        </Panel>
        <Panel
          title={t('screen.ap.invoicesWaiting')}
          description={t('screen.fm.otherApprovalsNote', { scope: scopeText })}
          span={7}
          index={6}
        >
          <SectionContent
            state={waiting}
            isEmpty={(a) => a.length === 0}
            empty={t('screen.nothingWaiting')}
          >
            {(a) => <ApprovalList approvals={a} entities={entities} />}
          </SectionContent>
        </Panel>
        <Panel
          title={t('screen.ap.overdueVendors')}
          description={t('screen.unitScope', { scope: scopeText })}
          span={5}
          index={7}
        >
          <SectionContent state={vendors}>
            {(rows) => (
              <PartyTable
                caption={t('screen.ap.overdueVendors')}
                partyHeader={t('screen.ap.vendor')}
                rows={rows}
                entities={entities}
                empty={t('screen.ap.noOverdueVendors')}
              />
            )}
          </SectionContent>
        </Panel>
        <Placeholder title={t('screen.assistant')} index={8} />
        <ReportsPanel
          role="ap"
          scope={scope}
          entities={entities}
          settings={settings}
          status={status}
          index={9}
        />
      </PanelGrid>
    </>
  );
}

const doneText = (done: boolean): string => (done ? t('screen.ap.done') : t('screen.ap.notDone'));
