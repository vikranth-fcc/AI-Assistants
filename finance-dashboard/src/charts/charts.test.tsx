import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { approvalHeat } from '@/domain/calc/approvals';
import { paymentsDueByWeek, holdsByReason } from '@/domain/calc/payables';
import { profitBridge } from '@/domain/calc/profit';
import type { Approval, HeldInvoice, PaymentsDue, ProfitLines } from '@/domain/types';
import { AppearanceProvider } from '@/features/appearance/AppearanceProvider';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { formatMoney } from '@/i18n/format';
import { memoryStorage } from '@/test/memoryStorage';
import { setDeviceMedia } from '@/test/matchMedia';
import { REDUCED_MOTION_QUERY } from '@/theme/media';
import { AgeingChart } from './AgeingChart';
import { money } from './chartParts';
import { ApprovalDaysChart } from './ApprovalDaysChart';
import { ApprovalHeatmap } from './ApprovalHeatmap';
import { CashForecastChart } from './CashForecastChart';
import { CloseRing } from './CloseRing';
import { EntityProfitChart } from './EntityProfitChart';
import { HoldReasonsChart } from './HoldReasonsChart';
import { PaymentsDueChart } from './PaymentsDueChart';
import { ProfitBridge } from './ProfitBridge';
import { TrendLine } from './TrendLine';

/* ---------- A stand-in for ECharts that records what the wrapper asks of it ---------- */

type Option = Record<string, unknown>;
interface Fake {
  options: { option: Option; notMerge: boolean }[];
  click: ((p: { dataIndex: number }) => void) | null;
  disposed: boolean;
}
const fakes: Fake[] = [];

vi.mock('./echarts', () => ({
  createChart: () => {
    const fake: Fake = { options: [], click: null, disposed: false };
    fakes.push(fake);
    return {
      setOption: (option: Option, opts: { notMerge: boolean }) => {
        fake.options.push({ option, notMerge: opts.notMerge });
      },
      resize: () => undefined,
      on: (_: string, handler: (p: { dataIndex: number }) => void) => {
        fake.click = handler;
      },
      off: () => {
        fake.click = null;
      },
      dispose: () => {
        fake.disposed = true;
      },
    };
  },
}));

beforeEach(() => {
  fakes.length = 0;
  setDeviceMedia([]);
});

function Wrap({ children }: { readonly children: ReactNode }) {
  return (
    <AppearanceProvider storage={memoryStorage()}>
      <FluentProvider theme={webLightTheme}>{children}</FluentProvider>
    </AppearanceProvider>
  );
}

/** Renders a chart and waits for its first draw. */
async function draw(ui: ReactNode) {
  const view = render(<Wrap>{ui}</Wrap>);
  await waitFor(() => {
    expect(fakes.at(-1)?.options.length ?? 0).toBeGreaterThan(0);
  });
  return view;
}

const lastOption = (): Option => {
  const option = fakes.at(-1)?.options.at(-1)?.option;
  if (!option) throw new Error('Nothing drawn');
  return option;
};
const series = (i = 0) => (lastOption()['series'] as Option[])[i] as Option;
type Formatter = (p: unknown) => string;
const labelText = (s: Option, p: unknown): string => {
  const f = (s['label'] as { formatter: Formatter | string }).formatter;
  return typeof f === 'string' ? f : f(p);
};

/** Opens the table and returns its body cells, row by row. */
async function tableCells(): Promise<string[][]> {
  await userEvent.setup().click(screen.getByRole('button', { name: 'Show table' }));
  const table = screen.getByRole('table');
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((r) =>
      within(r)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    );
}

const lines = (
  revenue: number,
  directCost: number,
  staffCost: number,
  otherCost: number,
): ProfitLines => ({
  revenue,
  directCost,
  staffCost,
  otherCost,
});

/* ---------- The wrapper ---------- */

describe('Chart wrapper', () => {
  const holds: HeldInvoice[] = [
    {
      id: 'A',
      vendor: 'V',
      entity: 'KW',
      amount: 52_100,
      reason: 'priceAbovePurchaseOrder',
      purchaseOrder: null,
      buyer: 'B',
      daysOnHold: 3,
    },
  ];

  it('gives the chart a text label and draws it with plain-text tooltips', async () => {
    await draw(<HoldReasonsChart reasons={holdsByReason(holds)} />);
    expect(screen.getByRole('img', { name: /Value of invoices on hold by reason/ })).toBeVisible();
    expect((lastOption()['tooltip'] as Option)['renderMode']).toBe('richText');
    expect(lastOption()['animation']).toBe(true);
  });

  it('swaps the chart for its table and back', async () => {
    const user = userEvent.setup();
    await draw(<HoldReasonsChart reasons={holdsByReason(holds)} />);
    await user.click(screen.getByRole('button', { name: 'Show table' }));
    expect(screen.getByRole('table')).toBeVisible();
    expect(screen.queryByRole('img')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Show chart' }));
    expect(screen.getByRole('img')).toBeVisible();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('shows a message and no chart or table button without data', () => {
    render(
      <Wrap>
        <HoldReasonsChart reasons={[]} />
      </Wrap>,
    );
    expect(screen.getByText('No invoices are on hold.')).toBeVisible();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Show table' })).toBeNull();
  });

  it('turns motion off when the device asks for reduced motion', async () => {
    setDeviceMedia([REDUCED_MOTION_QUERY]);
    await draw(<HoldReasonsChart reasons={holdsByReason(holds)} />);
    expect(lastOption()['animation']).toBe(false);
  });

  it('updates in place when the theme changes, and redraws for new figures', async () => {
    function Probe() {
      const { setMode } = useAppearance();
      return (
        <button
          type="button"
          onClick={() => {
            setMode('dark');
          }}
        >
          Go dark
        </button>
      );
    }
    const reasons = holdsByReason(holds);
    const { rerender } = await draw(
      <>
        <Probe />
        <HoldReasonsChart reasons={reasons} />
      </>,
    );
    const fake = fakes.at(-1);
    const lightColour = (series()['itemStyle'] as Option)['color'];
    expect(fake?.options.at(-1)?.notMerge).toBe(true);

    await userEvent.setup().click(screen.getByRole('button', { name: 'Go dark' }));
    await waitFor(() => {
      expect((series()['itemStyle'] as Option)['color']).not.toBe(lightColour);
    });
    expect(fake?.options.at(-1)?.notMerge).toBe(false);

    rerender(
      <Wrap>
        <Probe />
        <HoldReasonsChart
          reasons={holdsByReason([...holds, ...holds.map((h) => ({ ...h, id: 'B' }))])}
        />
      </Wrap>,
    );
    await waitFor(() => {
      expect(fakes.at(-1)?.options.at(-1)?.notMerge).toBe(true);
    });
  });

  it('closes the chart when it is removed', async () => {
    const { unmount } = await draw(<HoldReasonsChart reasons={holdsByReason(holds)} />);
    const fake = fakes.at(-1);
    unmount();
    expect(fake?.disposed).toBe(true);
  });
});

/* ---------- Each chart: the table shows the same figures as the chart ---------- */

describe('charts and their tables', () => {
  it('approval heatmap', async () => {
    const approval = (
      id: string,
      type: Approval['type'],
      amount: number,
      days: number,
    ): Approval => ({
      id,
      type,
      party: 'P',
      entity: 'KW',
      amount,
      requestedBy: 'A',
      daysWaiting: days,
      note: '',
    });
    const rows = approvalHeat([
      approval('1', 'journal', 149_000, 1),
      approval('2', 'journal', 27_000, 7),
      approval('3', 'vendorInvoice', 22_000, 0),
    ]);
    await draw(<ApprovalHeatmap rows={rows} count={3} value={198_000} />);
    const items = series()['data'] as { value: [number, number, number]; label: Option }[];
    const cells = await tableCells();
    const shown = items.filter((i) => i.label['show'] === true);
    expect(shown).toHaveLength(3);
    for (const item of shown) {
      const [x, y] = item.value;
      expect(cells[y]?.[x + 1]).toBe(item.label['formatter']);
    }
    expect(cells.map((r) => r[0])).toEqual(['Vendor invoice', 'Journal']);
  });

  it('close ring', async () => {
    await draw(<CloseRing done={9} open={3} total={12} percent={75} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('9 of 12 close tasks done, 75%.');
    expect(labelText(series(), {})).toBe('75%');
    const data = series()['data'] as { value: number }[];
    expect(await tableCells()).toEqual([
      ['Done', String(data[0]?.value)],
      ['Open', String(data[1]?.value)],
    ]);
  });

  it('cash forecast', async () => {
    const weeks = [
      { weekStart: '2026-12-27', balance: 2_000_000 },
      { weekStart: '2027-01-03', balance: 1_400_000 },
      { weekStart: '2027-01-10', balance: 1_800_000 },
    ];
    await draw(<CashForecastChart weeks={weeks} minimum={1_500_000} lowest={weeks[1] ?? null} />);
    const s = series();
    const minimum = (s['markLine'] as { label: { formatter: string } }).label.formatter;
    const lowest = (s['markPoint'] as { label: { formatter: string } }).label.formatter;
    expect(minimum).toBe('Minimum 1,500K');
    expect(lowest).toBe('Lowest 1,400K');
    expect(await tableCells()).toEqual([
      ['27 Dec', '2,000K', 'At or above minimum'],
      ['3 Jan', '1,400K', 'Below minimum'],
      ['10 Jan', '1,800K', 'At or above minimum'],
    ]);
  });

  it('budget to actual profit', async () => {
    const steps = profitBridge({
      actual: lines(1_100_000, 500_000, 200_000, 90_000),
      budget: lines(1_000_000, 400_000, 210_000, 100_000),
    });
    await draw(<ProfitBridge steps={steps} />);
    const chartLabels = steps.map((_, i) => labelText(series(1), { dataIndex: i }));
    expect(chartLabels).toEqual(['290K', '+100K', '−100K', '+10K', '+10K', '310K']);
    const cells = await tableCells();
    expect(cells.map((r) => r[1])).toEqual(chartLabels);
    expect(cells.map((r) => r[2])).toEqual([
      'Net profit',
      'Helps profit',
      'Reduces profit',
      'Helps profit',
      'Helps profit',
      'Net profit',
    ]);
  });

  it('net profit by entity, selecting a bar or a table button filters', async () => {
    const onSelect = vi.fn();
    const rows = [
      { entity: 'KW' as const, name: 'Kuwait', actual: 1_487_000, budget: 1_520_000 },
      { entity: 'AE' as const, name: 'UAE', actual: 159_000, budget: 560_000 },
    ];
    await draw(<EntityProfitChart rows={rows} selected="all" onSelect={onSelect} />);
    const actual = (series(1)['data'] as { value: number }[]).map((d) =>
      labelText(series(1), { value: d.value }),
    );
    act(() => {
      fakes.at(-1)?.click?.({ dataIndex: 1 });
    });
    expect(onSelect).toHaveBeenLastCalledWith('AE');

    const cells = await tableCells();
    expect(cells.map((r) => r[1])).toEqual(actual);
    expect(cells.map((r) => r[2])).toEqual(['1,520K', '560K']);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Show Kuwait' }));
    expect(onSelect).toHaveBeenLastCalledWith('KW');
  });

  it('receivables and payables by age', async () => {
    const receivables = {
      notDue: 2_700_000,
      days1to30: 820_000,
      days31to60: 480_000,
      days61to90: 300_000,
      over90: 250_000,
    };
    const payables = {
      notDue: 1_500_000,
      days1to30: 380_000,
      days31to60: 190_000,
      days61to90: 80_000,
      over90: 30_000,
    };
    await draw(<AgeingChart receivables={receivables} payables={payables} isEmpty={false} />);
    const groups = lastOption()['series'] as { data: number[] }[];
    const cells = await tableCells();
    groups.forEach((g, i) => {
      // Rows of the chart: payables first, then receivables.
      expect(cells[i]?.[1]).toBe(money(g.data[1] ?? Number.NaN));
      expect(cells[i]?.[2]).toBe(money(g.data[0] ?? Number.NaN));
    });
    expect(screen.getAllByRole('listitem').map((l) => l.textContent)).toEqual([
      'Not due',
      '1 to 30 days',
      '31 to 60 days',
      '61 to 90 days',
      'Over 90 days',
    ]);
  });

  it('payments due by week', async () => {
    const due: PaymentsDue[] = [
      {
        entity: 'KW',
        overdue: { ready: 120_000, onHold: 99_000 },
        weeks: [{ weekStart: '2026-12-27', ready: 130_000, onHold: 22_000 }],
      },
    ];
    const columns = paymentsDueByWeek(due);
    await draw(<PaymentsDueChart columns={columns} />);
    const totals = columns.map((_, i) => labelText(series(1), { dataIndex: i }));
    expect(totals).toEqual(['219K', '152K']);
    expect(await tableCells()).toEqual([
      ['Overdue', '120K', '99K', totals[0]],
      ['27 Dec', '130K', '22K', totals[1]],
    ]);
  });

  it('reasons for holds', async () => {
    const held = (id: string, amount: number, reason: HeldInvoice['reason']): HeldInvoice => ({
      id,
      vendor: 'V',
      entity: 'KW',
      amount,
      reason,
      purchaseOrder: null,
      buyer: 'B',
      daysOnHold: 1,
    });
    const reasons = holdsByReason([
      held('A', 52_100, 'priceAbovePurchaseOrder'),
      held('B', 11_900, 'quantityAboveReceipt'),
      held('C', 6_000, 'quantityAboveReceipt'),
    ]);
    await draw(<HoldReasonsChart reasons={reasons} />);
    const chartLabels = (series()['data'] as number[]).map((v) =>
      labelText(series(), { value: v }),
    );
    expect(chartLabels).toEqual(['52.1K', '17.9K']);
    expect(await tableCells()).toEqual([
      ['Price above purchase order', '1', chartLabels[0]],
      ['Quantity above receipt', '2', chartLabels[1]],
    ]);
  });

  it('days to approve by month with target', async () => {
    const months = [
      { month: '2026-10', averageDaysToApprove: 6.6 },
      { month: '2026-11', averageDaysToApprove: 6.2 },
    ];
    await draw(<ApprovalDaysChart months={months} target={5} />);
    const s = series();
    expect(labelText(s, { dataIndex: 0, value: 6.6 })).toBe('');
    expect(labelText(s, { dataIndex: 1, value: 6.2 })).toBe('6.2');
    expect((s['markLine'] as { label: { formatter: string } }).label.formatter).toBe('Target 5');
    expect(await tableCells()).toEqual([
      ['October 2026', '6.6'],
      ['November 2026', '6.2'],
    ]);
  });

  it('small trend line', async () => {
    const points = [
      { month: '2026-10', value: 2_000_000 },
      { month: '2026-11', value: 2_100_000 },
    ];
    await draw(
      <TrendLine
        label="Revenue by month"
        points={points}
        format={formatMoney}
        valueHeader="Revenue"
      />,
    );
    expect(series()['data']).toEqual([2_000_000, 2_100_000]);
    expect(await tableCells()).toEqual([
      ['October 2026', 'KWD 2.00M'],
      ['November 2026', 'KWD 2.10M'],
    ]);
  });
});
