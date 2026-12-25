import { useCallback } from 'react';
import { CashForecastChart } from '@/charts/CashForecastChart';
import { EntityProfitChart } from '@/charts/EntityProfitChart';
import { ProfitBridge } from '@/charts/ProfitBridge';
import { TrendLine } from '@/charts/TrendLine';
import { useDataService } from '@/app/dataServiceContext';
import { HeadlineArea } from '@/components/HeadlineArea';
import { KpiRow, KpiTile } from '@/components/KpiTile';
import { Panel, PanelGrid } from '@/components/Panel';
import { StatusTag } from '@/components/StatusTag';
import { netProfit } from '@/domain/calc/profit';
import { PurchaseOrderPanel } from '@/features/approvals/PurchaseOrderPanel';
import { CreatePresentation } from '@/features/deck/CreatePresentation';
import { EmailsPanel } from '@/features/emails/EmailsPanel';
import { ReportsPanel } from '@/features/reports/ReportsPanel';
import { t } from '@/i18n';
import { formatDays, formatMoney, formatMonth, formatPercent, formatPoints } from '@/i18n/format';
import { renderSentence } from '@/i18n/sentence';
import { ApprovalList } from '../ApprovalList';
import { PartyTable } from '../PartyTable';
import { SectionContent } from '../SectionContent';
import { largestFirst } from '../sharedFigures';
import { periodName, scopeName, type ScreenProps } from '../screenProps';
import { useSection } from '../useSection';
import { DebtPanel } from './DebtPanel';
import {
  bridge,
  cfoHeadline,
  cfoKpis,
  commentary,
  entityResults,
  highValueApprovals,
  provisional,
  type Measure,
} from './figures';

const CUSTOMERS_SHOWN = 6;

export function CfoScreen({ scope, entities, settings, status, onEntityChange }: ScreenProps) {
  const service = useDataService();
  const { entity, period } = scope;
  const { reportingMonth, targets, highValueLimit } = settings;

  const headline = useSection(
    useCallback(async () => {
      const [forecasts, promises] = await Promise.all([
        service.getCashForecast({ entity, period }),
        service.getPromisesToPay(),
      ]);
      return cfoHeadline(forecasts, promises);
    }, [service, entity, period]),
  );
  const kpis = useSection(
    useCallback(async () => {
      const q = { entity, period };
      const [results, ageing] = await Promise.all([service.getResults(q), service.getAgeing(q)]);
      return cfoKpis({ results, ageing, period, reportingMonth });
    }, [service, entity, period, reportingMonth]),
  );
  const close = useSection(
    useCallback(
      () => service.getCloseTasks({ entity, period }).then(provisional),
      [service, entity, period],
    ),
  );
  const steps = useSection(
    useCallback(
      () => service.getResults({ entity, period }).then((r) => bridge(r, period, reportingMonth)),
      [service, entity, period, reportingMonth],
    ),
  );
  // Every entity, whatever the filter, so the CFO can pick one by its bar.
  const byEntity = useSection(
    useCallback(
      () =>
        service.getResults({ entity: 'all', period }).then((r) =>
          entityResults(r, entities, period, reportingMonth).map(({ entity: e, results }) => ({
            entity: e.code,
            name: e.name,
            actual: netProfit(results.actual),
            budget: netProfit(results.budget),
          })),
        ),
      [service, entities, period, reportingMonth],
    ),
  );
  const notes = useSection(
    useCallback(async () => {
      const q = { entity, period };
      const [results, forecasts, promises] = await Promise.all([
        service.getResults(q),
        service.getCashForecast(q),
        service.getPromisesToPay(),
      ]);
      const { forecast } = cfoHeadline(forecasts, promises);
      return commentary({ results, entities, period, reportingMonth, forecast });
    }, [service, entities, entity, period, reportingMonth]),
  );
  const highValue = useSection(
    useCallback(
      () =>
        service.getApprovals({ entity, period }).then((a) => highValueApprovals(a, highValueLimit)),
      [service, entity, period, highValueLimit],
    ),
  );
  const customers = useSection(
    useCallback(
      () =>
        service
          .getOverdueCustomers({ entity, period })
          .then((c) => largestFirst(c, CUSTOMERS_SHOWN)),
      [service, entity, period],
    ),
  );

  const scopeText = scopeName(entities, entity);
  const periodText = periodName(period, reportingMonth);
  const title = headline.status === 'ready' ? renderSentence(headline.data.title) : t('roles.cfo');

  return (
    <>
      <HeadlineArea
        title={title}
        summary={
          <SectionContent state={headline}>
            {(h) => h.lowestSentence && <p>{renderSentence(h.lowestSentence)}</p>}
          </SectionContent>
        }
        action={
          <CreatePresentation
            scope={scope}
            entities={entities}
            settings={settings}
            status={status}
          />
        }
        main={
          <>
            <h2 className="fd-side-title">{t('charts.cash.title')}</h2>
            <p className="fd-sub">{t('screen.unitScope', { scope: scopeText })}</p>
            <SectionContent state={headline}>
              {(h) => (
                <CashForecastChart
                  weeks={h.forecast.weeks}
                  minimum={h.forecast.minimum}
                  lowest={h.lowest}
                  surface="hero"
                />
              )}
            </SectionContent>
          </>
        }
      />

      <section aria-label={t('screen.keyFigures')}>
        <SectionContent state={kpis}>
          {(k) => (
            <KpiRow>
              <MeasureTile
                index={1}
                label={t('screen.cfo.revenue')}
                measure={k.revenue}
                format={formatMoney}
                against={(v) => formatPercent(v, { signed: true })}
              />
              <MeasureTile
                index={2}
                label={t('screen.cfo.grossMargin')}
                measure={k.grossMargin}
                format={(v) => formatPercent(v)}
                against={formatPoints}
              />
              <MeasureTile
                index={3}
                label={t('screen.cfo.netProfit')}
                measure={k.netProfit}
                format={formatMoney}
                against={(v) => formatPercent(v, { signed: true })}
              />
              <KpiTile
                index={4}
                label={t('screen.cfo.daysToCollect')}
                value={k.daysToCollect}
                format={formatDays}
                detail={t('screen.target', { target: String(targets.daysToCollect) })}
                {...(k.daysToCollect === null
                  ? {}
                  : {
                      status:
                        k.daysToCollect > targets.daysToCollect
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
        <SectionContent state={close}>
          {(c) => (
            <p className="fd-note">
              {c.provisional
                ? t('screen.cfo.provisional', {
                    period: periodText,
                    month: formatMonth(reportingMonth, false),
                    percent:
                      c.percent === null ? '' : formatPercent(c.percent / 100, { decimals: 0 }),
                  })
                : t('screen.cfo.final', { period: periodText })}
            </p>
          )}
        </SectionContent>
      </section>

      <PanelGrid>
        <PurchaseOrderPanel
          role="cfo"
          scope={scope}
          entities={entities}
          settings={settings}
          index={1}
        />
        <Panel
          title={t('charts.bridge.title')}
          description={t('screen.unitPeriod', { scope: scopeText, period: periodText })}
          span={7}
          index={2}
        >
          <SectionContent state={steps}>{(s) => <ProfitBridge steps={s} />}</SectionContent>
        </Panel>
        <Panel
          title={t('charts.entity.title')}
          description={t('screen.cfo.entityNote', { period: periodText })}
          span={5}
          index={3}
        >
          <SectionContent state={byEntity}>
            {(rows) => (
              <EntityProfitChart rows={rows} selected={entity} onSelect={onEntityChange} />
            )}
          </SectionContent>
        </Panel>
        <Panel title={t('screen.cfo.commentary')} span={7} index={4}>
          <SectionContent
            state={notes}
            isEmpty={(n) => n.length === 0}
            empty={t('charts.bridge.empty')}
          >
            {(n) => (
              <div className="fd-commentary">
                <StatusTag tone="neutral">{t('screen.cfo.draft')}</StatusTag>
                {n.map((s) => (
                  <p key={s.key}>{renderSentence(s)}</p>
                ))}
                <p className="fd-sub">{t('screen.cfo.commentaryNote')}</p>
              </div>
            )}
          </SectionContent>
        </Panel>
        <EmailsPanel settings={settings} status={status} span={5} index={5} />
        <Panel
          title={t('screen.cfo.highValue')}
          description={t('screen.cfo.highValueNote', { limit: formatMoney(highValueLimit) })}
          span={7}
          index={6}
        >
          <SectionContent
            state={highValue}
            isEmpty={(a) => a.length === 0}
            empty={t('screen.nothingWaiting')}
          >
            {(a) => <ApprovalList approvals={a} entities={entities} />}
          </SectionContent>
        </Panel>
        <Panel
          title={t('screen.cfo.overdueCustomers')}
          description={t('screen.unitScope', { scope: scopeText })}
          span={5}
          index={7}
        >
          <SectionContent state={customers}>
            {(rows) => (
              <PartyTable
                caption={t('screen.cfo.overdueCustomers')}
                partyHeader={t('screen.cfo.customer')}
                rows={rows}
                entities={entities}
                empty={t('screen.cfo.noOverdueCustomers')}
              />
            )}
          </SectionContent>
        </Panel>
        <DebtPanel
          scope={scope}
          entities={entities}
          settings={settings}
          status={status}
          index={8}
        />
        <ReportsPanel
          role="cfo"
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

interface MeasureTileProps {
  readonly index: number;
  readonly label: string;
  readonly measure: Measure;
  readonly format: (v: number) => string;
  readonly against: (v: number) => string;
}

/** A key figure against budget, with its trend over the year. */
function MeasureTile({ index, label, measure, format, against }: MeasureTileProps) {
  const a = measure.againstBudget;
  return (
    <KpiTile
      index={index}
      label={label}
      value={measure.value}
      format={format}
      {...(a === null
        ? {}
        : {
            status: {
              tone: a < 0 ? ('bad' as const) : ('good' as const),
              text: t('screen.cfo.againstBudget', { value: against(a) }),
            },
          })}
      chart={
        <TrendLine
          label={t('screen.cfo.trend', { measure: label })}
          points={measure.trend}
          format={format}
          valueHeader={label}
        />
      }
    />
  );
}
