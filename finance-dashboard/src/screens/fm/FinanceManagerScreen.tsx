import { useCallback } from 'react';
import { AgeingChart } from '@/charts/AgeingChart';
import { ApprovalHeatmap } from '@/charts/ApprovalHeatmap';
import { CloseRing } from '@/charts/CloseRing';
import { useDataService } from '@/app/dataServiceContext';
import { DataTable } from '@/components/DataTable';
import { HeadlineArea } from '@/components/HeadlineArea';
import { KpiRow, KpiTile } from '@/components/KpiTile';
import { Panel, PanelGrid } from '@/components/Panel';
import { StatusTag } from '@/components/StatusTag';
import type { BudgetStatus } from '@/domain/calc/budget';
import { EmailsPanel } from '@/features/emails/EmailsPanel';
import { ReportsPanel } from '@/features/reports/ReportsPanel';
import { t, tPlural } from '@/i18n';
import { formatMoney, formatMonth, formatPercent, formatThousands } from '@/i18n/format';
import { renderSentence } from '@/i18n/sentence';
import { PurchaseOrderPanel } from '@/features/approvals/PurchaseOrderPanel';
import { ApprovalList } from '../ApprovalList';
import { Placeholder } from '../Placeholder';
import { SectionContent } from '../SectionContent';
import { ageingTotals, otherApprovals } from '../sharedFigures';
import { entityName, scopeName, type ScreenProps } from '../screenProps';
import { useSection } from '../useSection';
import { budgetRows, closeFigures, fmHeadline, fmKpis } from './figures';
import { MarkTaskDone } from './MarkTaskDone';

const OTHER_APPROVALS_SHOWN = 6;

const BUDGET_TONE: Record<BudgetStatus, { tone: 'good' | 'warning' | 'bad'; text: string } | null> =
  {
    withinBudget: null,
    nearLimit: { tone: 'warning', text: t('screen.fm.nearLimit') },
    overBudget: { tone: 'bad', text: t('screen.fm.overBudget') },
  };

export function FinanceManagerScreen({ scope, entities, settings, status }: ScreenProps) {
  const service = useDataService();
  const { entity, period } = scope;
  const month = settings.reportingMonth;

  const headline = useSection(
    useCallback(
      () => service.getApprovals({ entity, period }).then(fmHeadline),
      [service, entity, period],
    ),
  );
  const close = useSection(
    useCallback(
      () => service.getCloseTasks({ entity, period }).then((tasks) => closeFigures(tasks, month)),
      [service, entity, period, month],
    ),
  );
  const kpis = useSection(
    useCallback(async () => {
      const q = { entity, period };
      const [approvals, ageing, banks] = await Promise.all([
        service.getApprovals(q),
        service.getAgeing(q),
        service.getBankAccounts(q),
      ]);
      return fmKpis(approvals, ageing, banks, settings.targets.unreconciledBankLines);
    }, [service, entity, period, settings.targets.unreconciledBankLines]),
  );
  const others = useSection(
    useCallback(
      () => service.getApprovals({ entity, period }).then((a) => otherApprovals('fm', a)),
      [service, entity, period],
    ),
  );
  const ageing = useSection(
    useCallback(
      () => service.getAgeing({ entity, period }).then(ageingTotals),
      [service, entity, period],
    ),
  );
  const budgets = useSection(
    useCallback(
      () => service.getBudgets({ entity: 'all', period }).then(budgetRows),
      [service, period],
    ),
  );
  const banks = useSection(
    useCallback(() => service.getBankAccounts({ entity, period }), [service, entity, period]),
  );

  const scopeText = scopeName(entities, entity);
  const title = headline.status === 'ready' ? renderSentence(headline.data.title) : t('roles.fm');

  return (
    <>
      <HeadlineArea
        title={title}
        summary={
          <SectionContent state={close}>
            {(c) => <p>{renderSentence(c.sentence)}</p>}
          </SectionContent>
        }
        main={
          <>
            <h2 className="fd-side-title">{t('charts.heatmap.title')}</h2>
            <p className="fd-sub">{t('screen.fm.heatmapNote', { scope: scopeText })}</p>
            <SectionContent state={headline}>
              {(h) => (
                <ApprovalHeatmap
                  rows={h.heat}
                  count={h.summary.count}
                  value={h.summary.value}
                  surface="hero"
                />
              )}
            </SectionContent>
          </>
        }
        side={
          <>
            <h2 className="fd-side-title">
              {t('screen.fm.close', { month: formatMonth(month, false) })}
            </h2>
            <SectionContent state={close}>
              {(c) => (
                <>
                  <p className="fd-sub">
                    {t('screen.fm.tasksDone', { done: String(c.done), total: String(c.total) })}
                  </p>
                  <CloseRing
                    done={c.done}
                    open={c.open}
                    total={c.total}
                    percent={c.percent}
                    surface="hero"
                  />
                  <ul className="fd-rows">
                    {c.openTasks.map((task) => (
                      <li key={task.id} className="fd-row">
                        <span>{task.name}</span>
                        <span className="fd-sub fd-row__amount">
                          {task.daysLate !== null && task.daysLate > 0
                            ? tPlural('screen.fm.late', task.daysLate, {
                                count: String(task.daysLate),
                                owner: task.owner,
                              })
                            : task.waitingFor !== null
                              ? t('screen.fm.waitingFor', {
                                  owner: task.owner,
                                  what: task.waitingFor,
                                })
                              : t('screen.fm.open', { owner: task.owner })}
                        </span>
                        <span className="fd-row__action">
                          <MarkTaskDone task={task} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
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
                label={t('screen.fm.approvalsWaiting')}
                value={k.approvals.value}
                format={formatMoney}
                detail={tPlural('screen.items', k.approvals.count, {
                  count: String(k.approvals.count),
                })}
              />
              <KpiTile
                index={2}
                label={t('screen.fm.overdueReceivables')}
                value={k.overdueReceivables}
                format={formatMoney}
                detail={share(k.overdueReceivablesShare, 'screen.fm.ofReceivables')}
              />
              <KpiTile
                index={3}
                label={t('screen.fm.overduePayables')}
                value={k.overduePayables}
                format={formatMoney}
                detail={share(k.overduePayablesShare, 'screen.fm.ofPayables')}
              />
              <KpiTile
                index={4}
                label={t('screen.fm.bankBalance')}
                value={k.bankBalance}
                format={formatMoney}
                detail={tPlural('screen.fm.accounts', k.bankAccounts, {
                  count: String(k.bankAccounts),
                })}
              />
              <KpiTile
                index={5}
                label={t('screen.fm.unreconciled')}
                value={k.unreconciled}
                format={(v) => String(Math.round(v))}
                status={
                  k.unreconciled > k.unreconciledLimit
                    ? {
                        tone: 'bad',
                        text: t('screen.fm.aboveLimit', { limit: String(k.unreconciledLimit) }),
                      }
                    : {
                        tone: 'good',
                        text: t('screen.fm.withinLimit', { limit: String(k.unreconciledLimit) }),
                      }
                }
              />
            </KpiRow>
          )}
        </SectionContent>
      </section>

      <PanelGrid>
        <PurchaseOrderPanel
          role="fm"
          scope={scope}
          entities={entities}
          settings={settings}
          index={1}
        />
        <Panel
          title={t('screen.otherApprovals')}
          description={t('screen.fm.otherApprovalsNote', { scope: scopeText })}
          span={7}
          index={2}
        >
          <SectionContent
            state={others}
            isEmpty={(a) => a.length === 0}
            empty={t('screen.nothingWaiting')}
          >
            {(a) => (
              <ApprovalList approvals={a.slice(0, OTHER_APPROVALS_SHOWN)} entities={entities} />
            )}
          </SectionContent>
        </Panel>
        <EmailsPanel settings={settings} status={status} span={5} index={3} />
        <Panel
          title={t('charts.ageing.title')}
          description={t('screen.unitScope', { scope: scopeText })}
          span={7}
          index={4}
        >
          <SectionContent state={ageing}>{(a) => <AgeingChart {...a} />}</SectionContent>
        </Panel>
        <Panel
          title={t('screen.fm.budgetUsed')}
          description={t('screen.fm.budgetNote')}
          span={5}
          index={5}
        >
          <SectionContent
            state={budgets}
            isEmpty={(b) => b.length === 0}
            empty={t('screen.fm.noBudgets')}
          >
            {(rows) => (
              <ul className="fd-rows">
                {rows.map((b) => {
                  const tone = BUDGET_TONE[b.status];
                  const shown =
                    b.used === null ? t('kpi.noData') : formatPercent(b.used, { decimals: 0 });
                  return (
                    <li key={b.department} className="fd-budget">
                      <div className="fd-budget__head">
                        <span>{b.department}</span>
                        <span>
                          <b>{shown}</b>{' '}
                          {tone && <StatusTag tone={tone.tone}>{tone.text}</StatusTag>}
                        </span>
                      </div>
                      <div className="fd-meter" data-status={b.status} aria-hidden="true">
                        <span
                          style={{ inlineSize: `${String(Math.min(100, (b.used ?? 0) * 100))}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </SectionContent>
        </Panel>
        <Panel
          title={t('screen.fm.bankAccounts')}
          description={t('screen.unitScope', { scope: scopeText })}
          index={6}
        >
          <SectionContent state={banks}>
            {(rows) => (
              <DataTable
                caption={t('screen.fm.bankAccounts')}
                captionHidden
                columns={[
                  {
                    id: 'entity',
                    header: t('screen.entity'),
                    cell: (b) => entityName(entities, b.entity),
                  },
                  { id: 'name', header: t('screen.fm.account'), cell: (b) => b.name },
                  {
                    id: 'balance',
                    header: t('screen.fm.balance'),
                    numeric: true,
                    cell: (b) => formatThousands(b.balance),
                  },
                  {
                    id: 'lines',
                    header: t('screen.fm.unreconciled'),
                    numeric: true,
                    cell: (b) => String(b.unreconciledLines),
                  },
                ]}
                rows={rows}
                rowKey={(b) => `${b.entity}|${b.name}`}
                empty={t('screen.fm.noBanks')}
              />
            )}
          </SectionContent>
        </Panel>
        <Placeholder title={t('screen.assistant')} index={7} />
        <ReportsPanel
          role="fm"
          scope={scope}
          entities={entities}
          settings={settings}
          status={status}
          index={8}
        />
      </PanelGrid>
    </>
  );
}

function share(value: number | null, key: 'screen.fm.ofReceivables' | 'screen.fm.ofPayables') {
  return value === null ? undefined : t(key, { share: formatPercent(value, { decimals: 0 }) });
}
