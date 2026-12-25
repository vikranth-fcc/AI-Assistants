import { useCallback, type ReactNode } from 'react';
import { useDataService } from '@/app/dataServiceContext';
import { CashForecastChart } from '@/charts/CashForecastChart';
import { PaymentsDueChart } from '@/charts/PaymentsDueChart';
import { ProfitBridge } from '@/charts/ProfitBridge';
import { DataTable } from '@/components/DataTable';
import { Facts } from '@/components/Facts';
import type { DataService } from '@/data/DataService';
import { netProfit, periodResults, PROFIT_LINES } from '@/domain/calc/profit';
import { paymentsDueByWeek } from '@/domain/calc/payables';
import {
  AGEING_GROUPS,
  type DataStatus,
  type Entity,
  type ReportId,
  type Scope,
  type Settings,
} from '@/domain/types';
import { dataText, t, type TranslationKey } from '@/i18n';
import { formatDate, formatThousands } from '@/i18n/format';
import { bridge, cfoHeadline, entityResults } from '@/screens/cfo/figures';
import { PartyTable } from '@/screens/PartyTable';
import { entityName, periodName, scopeName } from '@/screens/screenProps';
import { SectionContent } from '@/screens/SectionContent';
import { ageingTotals } from '@/screens/sharedFigures';
import { useSection } from '@/screens/useSection';

interface Props {
  readonly id: ReportId;
  readonly scope: Scope;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
}

interface Preview {
  /** Figures for the chosen period, or as at the day of the data. */
  readonly basis: 'period' | 'asAt';
  readonly render: (service: DataService, p: Props) => Promise<ReactNode>;
}

/** What a report opens with, a preview where the app has its data, and where the full report is. */
export function ReportDetails(props: Props) {
  const { id, scope, entities, settings, status } = props;
  const preview = PREVIEWS[id];
  const period = periodName(scope.period, settings.reportingMonth);
  return (
    <div>
      <Facts
        rows={[
          { label: t('shell.entity'), value: scopeName(entities, scope.entity) },
          { label: t('shell.period'), value: period },
        ]}
      />
      {preview ? (
        <>
          <h3>{t('reports.preview')}</h3>
          <p className="fd-sub">
            {preview.basis === 'period'
              ? t('reports.basisPeriod', { period })
              : t('reports.basisAsAt', { date: formatDate(status.asOf, 'dayMonthYear') })}
          </p>
          <PreviewContent preview={preview} {...props} />
        </>
      ) : (
        <p>{t('reports.noPreview')}</p>
      )}
      <p className="fd-sub fd-drawer-note">
        {status.source === 'sample' ? t('reports.d365Sample') : t('reports.d365')}
      </p>
    </div>
  );
}

function PreviewContent({
  preview,
  id,
  scope,
  entities,
  settings,
  status,
}: Props & { readonly preview: Preview }) {
  const service = useDataService();
  const { entity, period } = scope;
  const content = useSection(
    useCallback(
      () =>
        preview.render(service, {
          id,
          scope: { entity, period },
          entities,
          settings,
          status,
        }),
      [preview, service, id, entity, period, entities, settings, status],
    ),
  );
  return <SectionContent state={content}>{(node) => node}</SectionContent>;
}

/* ---------- Previews, from the data the screens already use ---------- */

const ageingPreview = (side: 'receivables' | 'payables'): Preview => ({
  basis: 'asAt',
  render: async (service, { scope }) => {
    const amounts = ageingTotals(await service.getAgeing(scope))[side];
    return (
      <DataTable
        caption={t(`charts.ageing.${side}`)}
        captionHidden
        columns={[
          { id: 'age', header: t('charts.ageing.age'), cell: (g) => t(`ageingGroups.${g}`) },
          {
            id: 'amount',
            header: t(`charts.ageing.${side}`),
            numeric: true,
            cell: (g) => formatThousands(amounts[g]),
          },
        ]}
        rows={AGEING_GROUPS}
        rowKey={(g) => g}
        empty={t('charts.ageing.empty')}
      />
    );
  },
});

const bankPreview: Preview = {
  basis: 'asAt',
  render: async (service, { scope, entities }) => (
    <DataTable
      caption={t('screen.fm.bankAccounts')}
      captionHidden
      columns={[
        { id: 'name', header: t('screen.fm.account'), cell: (b) => dataText(b.name) },
        { id: 'entity', header: t('screen.entity'), cell: (b) => entityName(entities, b.entity) },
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
      rows={await service.getBankAccounts(scope)}
      rowKey={(b) => `${b.entity}|${b.name}`}
      empty={t('screen.fm.noBanks')}
    />
  ),
};

const budgetPreview: Preview = {
  basis: 'period',
  render: async (service, { scope, settings }) => (
    <ProfitBridge
      steps={bridge(await service.getResults(scope), scope.period, settings.reportingMonth)}
    />
  ),
};

const incomePreview: Preview = {
  basis: 'period',
  render: async (service, { scope, settings }) => {
    const results = await service.getResults(scope);
    const r = periodResults(results, scope.period, settings.reportingMonth);
    const lines = PROFIT_LINES.map((l) => ({
      key: `profitLines.${l}` as TranslationKey,
      actual: r.actual[l],
      budget: r.budget[l],
    }));
    const total = {
      key: 'charts.bridge.netProfit' as TranslationKey,
      actual: netProfit(r.actual),
      budget: netProfit(r.budget),
    };
    return (
      <DataTable
        caption={t('reports.names.incomeStatement')}
        captionHidden
        columns={[
          { id: 'line', header: t('reports.line'), cell: (x) => t(x.key) },
          {
            id: 'actual',
            header: t('charts.bridge.actual'),
            numeric: true,
            cell: (x) => formatThousands(x.actual),
          },
          {
            id: 'budget',
            header: t('charts.bridge.budget'),
            numeric: true,
            cell: (x) => formatThousands(x.budget),
          },
        ]}
        rows={results.length === 0 ? [] : [...lines, total]}
        rowKey={(x) => x.key}
        empty={t('charts.bridge.empty')}
      />
    );
  },
};

const paymentsDuePreview: Preview = {
  basis: 'asAt',
  render: async (service, { scope }) => (
    <PaymentsDueChart columns={paymentsDueByWeek(await service.getPaymentsDue(scope))} />
  ),
};

const matchingPreview: Preview = {
  basis: 'asAt',
  render: async (service, { scope, entities }) => (
    <DataTable
      caption={t('reports.names.invoiceMatchingDetails')}
      captionHidden
      columns={[
        { id: 'id', header: t('actions.field.invoice'), cell: (i) => i.id },
        { id: 'vendor', header: t('screen.ap.vendor'), cell: (i) => i.vendor },
        { id: 'entity', header: t('screen.entity'), cell: (i) => entityName(entities, i.entity) },
        { id: 'reason', header: t('hold.reason'), cell: (i) => t(`holdReasons.${i.reason}`) },
        {
          id: 'amount',
          header: t('charts.holds.amount'),
          numeric: true,
          cell: (i) => formatThousands(i.amount, 1),
        },
      ]}
      rows={await service.getHeldInvoices(scope)}
      rowKey={(i) => i.id}
      empty={t('hold.empty')}
    />
  ),
};

const proposalPreview: Preview = {
  basis: 'asAt',
  render: async (service, { scope, entities }) => (
    <DataTable
      caption={t('reports.names.paymentProposal')}
      captionHidden
      columns={[
        { id: 'id', header: t('approvalTypes.paymentProposal'), cell: (r) => r.id },
        { id: 'entity', header: t('screen.entity'), cell: (r) => entityName(entities, r.entity) },
        {
          id: 'vendors',
          header: t('reports.vendors'),
          numeric: true,
          cell: (r) => String(r.vendorCount),
        },
        {
          id: 'amount',
          header: t('charts.holds.amount'),
          numeric: true,
          cell: (r) => formatThousands(r.amount),
        },
      ]}
      rows={await service.getPaymentRuns(scope)}
      rowKey={(r) => r.id}
      empty={t('reports.noProposal')}
    />
  ),
};

const entityPreview: Preview = {
  basis: 'period',
  render: async (service, { scope, entities, settings }) => (
    <DataTable
      caption={t('charts.entity.title')}
      captionHidden
      columns={[
        { id: 'entity', header: t('screen.entity'), cell: (r) => dataText(r.entity.name) },
        {
          id: 'revenue',
          header: t('screen.cfo.revenue'),
          numeric: true,
          cell: (r) => formatThousands(r.results.actual.revenue),
        },
        {
          id: 'profit',
          header: t('screen.cfo.netProfit'),
          numeric: true,
          cell: (r) => formatThousands(netProfit(r.results.actual)),
        },
        {
          id: 'budget',
          header: t('reports.profitBudget'),
          numeric: true,
          cell: (r) => formatThousands(netProfit(r.results.budget)),
        },
      ]}
      rows={entityResults(
        await service.getResults(scope),
        entities,
        scope.period,
        settings.reportingMonth,
      )}
      rowKey={(r) => r.entity.code}
      empty={t('charts.entity.empty')}
    />
  ),
};

const cashPreview: Preview = {
  basis: 'asAt',
  render: async (service, { scope }) => {
    const [forecasts, promises] = await Promise.all([
      service.getCashForecast(scope),
      service.getPromisesToPay(),
    ]);
    const { forecast, lowest } = cfoHeadline(forecasts, promises);
    return <CashForecastChart weeks={forecast.weeks} minimum={forecast.minimum} lowest={lowest} />;
  },
};

const customersPreview: Preview = {
  basis: 'asAt',
  render: async (service, { scope, entities }) => {
    const rows = await service.getOverdueCustomers(scope);
    return (
      <PartyTable
        caption={t('reports.names.topOverdueCustomers')}
        partyHeader={t('screen.cfo.customer')}
        rows={[...rows].sort((a, b) => b.overdue - a.overdue)}
        entities={entities}
        empty={t('screen.cfo.noOverdueCustomers')}
      />
    );
  },
};

/** Reports the app has data for. The others open in D365 only. */
const PREVIEWS: Readonly<Partial<Record<ReportId, Preview>>> = {
  customerAgeing: ageingPreview('receivables'),
  vendorAgeing: ageingPreview('payables'),
  bankReconciliation: bankPreview,
  budgetVsActual: budgetPreview,
  incomeStatement: incomePreview,
  paymentsDue: paymentsDuePreview,
  invoiceMatchingDetails: matchingPreview,
  paymentProposal: proposalPreview,
  resultsByEntity: entityPreview,
  cashFlowForecast: cashPreview,
  topOverdueCustomers: customersPreview,
};
