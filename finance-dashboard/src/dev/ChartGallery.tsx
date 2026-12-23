import { FluentProvider, Select, Switch } from '@fluentui/react-components';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AgeingChart } from '@/charts/AgeingChart';
import { ApprovalDaysChart } from '@/charts/ApprovalDaysChart';
import { ApprovalHeatmap } from '@/charts/ApprovalHeatmap';
import { CashForecastChart } from '@/charts/CashForecastChart';
import { CloseRing } from '@/charts/CloseRing';
import { EntityProfitChart, type EntityProfit } from '@/charts/EntityProfitChart';
import { HoldReasonsChart } from '@/charts/HoldReasonsChart';
import { PaymentsDueChart } from '@/charts/PaymentsDueChart';
import { ProfitBridge } from '@/charts/ProfitBridge';
import { TrendLine, type TrendPoint } from '@/charts/TrendLine';
import { HeadlineArea } from '@/components/HeadlineArea';
import { Panel, PanelGrid } from '@/components/Panel';
import { addAgeing, emptyAgeing, outstanding } from '@/domain/calc/ageing';
import {
  approvalHeat,
  summarizeApprovals,
  waitingFor,
  type ApprovalHeatRow,
} from '@/domain/calc/approvals';
import { forecastCash, lowestPoint, type Forecast, type ForecastWeek } from '@/domain/calc/cash';
import { closePercentage, openTasks } from '@/domain/calc/close';
import { yearToDate } from '@/domain/calc/dates';
import {
  holdsByReason,
  paymentsDueByWeek,
  type DueColumn,
  type HoldReasonTotal,
} from '@/domain/calc/payables';
import {
  netProfit,
  periodResults,
  profitBridge,
  totalsFor,
  type BridgeStep,
} from '@/domain/calc/profit';
import type { AgeingAmounts, EntityFilter, InvoiceCycleMonth } from '@/domain/types';
import type { DataService } from '@/data/DataService';
import { SampleDataService } from '@/data/sample/SampleDataService';
import { AppearanceProvider } from '@/features/appearance/AppearanceProvider';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { t } from '@/i18n';
import { formatMoney } from '@/i18n/format';
import { fluentTheme } from '@/theme/fluent';
import { isPaletteId, PALETTES } from '@/theme/palettes';
import type { ModeChoice } from '@/theme/buildTheme';
import '@/app/app.css';

/** Finished figures for every chart, made with the step 2 calculations. */
interface Figures {
  readonly heat: readonly ApprovalHeatRow[];
  readonly approvals: { readonly count: number; readonly value: number };
  readonly close: {
    readonly done: number;
    readonly open: number;
    readonly total: number;
    readonly percent: number | null;
  };
  readonly cash: {
    readonly weeks: readonly ForecastWeek[];
    readonly minimum: number;
    readonly lowest: ForecastWeek | null;
  };
  readonly bridge: readonly BridgeStep[];
  readonly entities: readonly EntityProfit[];
  readonly ageing: {
    readonly receivables: AgeingAmounts;
    readonly payables: AgeingAmounts;
    readonly isEmpty: boolean;
  };
  readonly due: readonly DueColumn[];
  readonly holds: readonly HoldReasonTotal[];
  readonly cycle: readonly InvoiceCycleMonth[];
  readonly target: number;
  readonly trend: readonly TrendPoint[];
}

async function loadFigures(): Promise<Figures> {
  const s: DataService = new SampleDataService();
  const scope = { entity: 'all', period: 'ytd' } as const;
  const [
    settings,
    entities,
    approvals,
    tasks,
    forecasts,
    promises,
    results,
    ageing,
    due,
    held,
    cycle,
  ] = await Promise.all([
    s.getSettings(),
    s.getEntities(),
    s.getApprovals(scope),
    s.getCloseTasks(scope),
    s.getCashForecast(scope),
    s.getPromisesToPay(),
    s.getResults(scope),
    s.getAgeing(scope),
    s.getPaymentsDue(scope),
    s.getHeldInvoices(scope),
    s.getInvoiceCycle(),
  ]);
  const mine = waitingFor('fm', approvals);
  const forecast: Forecast = forecastCash(forecasts, promises);
  const months = yearToDate(settings.reportingMonth);
  const open = openTasks(tasks).length;
  return {
    heat: approvalHeat(mine),
    approvals: summarizeApprovals(mine),
    close: {
      done: tasks.length - open,
      open,
      total: tasks.length,
      percent: closePercentage(tasks),
    },
    cash: { weeks: forecast.weeks, minimum: forecast.minimum, lowest: lowestPoint(forecast) },
    bridge: profitBridge(periodResults(results, 'ytd', settings.reportingMonth)),
    entities: entities.map((e) => {
      const r = totalsFor(
        results.filter((x) => x.entity === e.code),
        months,
      );
      return {
        entity: e.code,
        name: e.name,
        actual: netProfit(r.actual),
        budget: netProfit(r.budget),
      };
    }),
    ageing: (() => {
      const receivables = addAgeing(ageing.map((a) => a.receivables));
      const payables = addAgeing(ageing.map((a) => a.payables));
      return {
        receivables,
        payables,
        isEmpty: outstanding(receivables) + outstanding(payables) === 0,
      };
    })(),
    due: paymentsDueByWeek(due),
    holds: holdsByReason(held),
    cycle,
    target: settings.targets.daysToApproveInvoice,
    trend: months.map((m) => ({ month: m, value: totalsFor(results, [m]).actual.revenue })),
  };
}

const NONE: Figures = {
  // Every chart without data, to check the empty messages.
  heat: [],
  approvals: { count: 0, value: 0 },
  close: { done: 0, open: 0, total: 0, percent: null },
  cash: { weeks: [], minimum: 0, lowest: null },
  bridge: [],
  entities: [],
  ageing: { receivables: emptyAgeing(), payables: emptyAgeing(), isEmpty: true },
  due: [],
  holds: [],
  cycle: [],
  target: 5,
  trend: [],
};

export function ChartGallery() {
  return (
    <AppearanceProvider>
      <Themed />
    </AppearanceProvider>
  );
}

function Themed() {
  const { theme } = useAppearance();
  const fluent = useMemo(() => fluentTheme(theme), [theme]);
  return (
    <FluentProvider theme={fluent} style={{ backgroundColor: 'transparent' }}>
      <div className="fd-root">
        <main className="fd-wrap">
          <Gallery />
        </main>
      </div>
    </FluentProvider>
  );
}

function Gallery() {
  const { preferences, setMode, setPalette } = useAppearance();
  const [figures, setFigures] = useState<Figures | null>(null);
  const [empty, setEmpty] = useState(false);
  const [selected, setSelected] = useState<EntityFilter>('all');

  useEffect(() => {
    void loadFigures().then(setFigures);
  }, []);

  if (!figures) return null;
  const f = empty ? NONE : figures;
  const selectedName =
    figures.entities.find((e) => e.entity === selected)?.name ?? t('shell.allEntities');

  return (
    <>
      <HeadlineArea
        title={t('gallery.title')}
        summary={
          <>
            <p>{t('gallery.note')}</p>
            <div className="fd-actions">
              <Select
                className="fd-field"
                aria-label={t('appearance.mode')}
                value={preferences.mode}
                onChange={(_, d) => {
                  setMode(d.value as ModeChoice);
                }}
              >
                <option value="light">{t('appearance.modes.light')}</option>
                <option value="dark">{t('appearance.modes.dark')}</option>
                <option value="auto">{t('appearance.modes.auto')}</option>
              </Select>
              <Select
                className="fd-field"
                aria-label={t('appearance.palette')}
                value={preferences.palette ?? 'brand'}
                onChange={(_, d) => {
                  setPalette(isPaletteId(d.value) ? d.value : null);
                }}
              >
                <option value="brand">{t('appearance.brandColours')}</option>
                {PALETTES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {t(`palettes.${p.id}`)}
                  </option>
                ))}
              </Select>
              <Switch
                label={t('gallery.empty')}
                checked={empty}
                onChange={(_, d) => {
                  setEmpty(d.checked);
                }}
              />
            </div>
          </>
        }
        main={
          <Pane title={t('charts.heatmap.title')}>
            <ApprovalHeatmap
              rows={f.heat}
              count={f.approvals.count}
              value={f.approvals.value}
              surface="hero"
            />
          </Pane>
        }
        side={
          <Pane title={t('charts.ring.title')}>
            <CloseRing {...f.close} surface="hero" />
          </Pane>
        }
      />
      <section className="fd-hero" aria-label={t('charts.due.title')}>
        <div className="fd-hero__split">
          <div className="fd-hero__pane">
            <Pane title={t('charts.due.title')}>
              <PaymentsDueChart columns={f.due} surface="hero" />
            </Pane>
          </div>
          <div className="fd-hero__pane">
            <Pane title={t('charts.cash.title')}>
              <CashForecastChart {...f.cash} surface="hero" />
            </Pane>
          </div>
        </div>
      </section>
      <PanelGrid>
        <Panel title={t('charts.bridge.title')} span={6}>
          <ProfitBridge steps={f.bridge} />
        </Panel>
        <Panel title={t('charts.entity.title')} description={selectedName} span={6}>
          <EntityProfitChart rows={f.entities} selected={selected} onSelect={setSelected} />
        </Panel>
        <Panel title={t('charts.ageing.title')} span={6}>
          <AgeingChart {...f.ageing} />
        </Panel>
        <Panel title={t('charts.holds.title')} span={6}>
          <HoldReasonsChart reasons={f.holds} />
        </Panel>
        <Panel title={t('charts.cycle.title')} span={8}>
          <ApprovalDaysChart months={f.cycle} target={f.target} />
        </Panel>
        <Panel title={t('charts.trend.title')} span={4}>
          <TrendLine
            label={t('charts.trend.title')}
            points={f.trend}
            format={formatMoney}
            valueHeader={t('profitLines.revenue')}
          />
        </Panel>
      </PanelGrid>
    </>
  );
}

function Pane({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <>
      <h2 className="fd-panel__title">{title}</h2>
      {children}
    </>
  );
}
