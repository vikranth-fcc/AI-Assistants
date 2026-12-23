import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { formatMoney } from '@/i18n/format';
import { REDUCED_MOTION_QUERY } from '@/theme/media';
import { setDeviceMedia } from '@/test/matchMedia';
import { DataTable } from './DataTable';
import { Drawer } from './Drawer';
import { HeadlineArea } from './HeadlineArea';
import { KpiTile } from './KpiTile';
import { Panel } from './Panel';
import { StatusTag } from './StatusTag';
import { useCountUp } from './useCountUp';

const inFluent = (ui: ReactElement) =>
  render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>);

afterEach(() => {
  setDeviceMedia([]);
  vi.unstubAllGlobals();
});

describe('StatusTag', () => {
  it('shows its words with the tone as a class', () => {
    render(<StatusTag tone="bad">Late</StatusTag>);
    expect(screen.getByText('Late')).toHaveClass('fd-tag', 'fd-tag--bad');
  });
});

describe('Panel', () => {
  it('is a region named by its title, with a description and action', () => {
    render(
      <Panel
        title="Close progress"
        description="All entities"
        action={<button type="button">Open</button>}
        span={6}
      >
        <p>Body</p>
      </Panel>,
    );
    const region = screen.getByRole('region', { name: 'Close progress' });
    expect(region).toHaveAttribute('data-span', '6');
    expect(screen.getByRole('heading', { level: 2, name: 'Close progress' })).toBeInTheDocument();
    expect(screen.getByText('All entities')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
  });
});

describe('HeadlineArea', () => {
  it('has the screen’s one h1 and its panes', () => {
    render(
      <HeadlineArea title="CFO" summary={<p>Summary</p>} main={<p>Chart</p>} side={<p>Side</p>} />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'CFO' })).toBeInTheDocument();
    expect(screen.getByText('Chart')).toBeInTheDocument();
    expect(screen.getByText('Side')).toBeInTheDocument();
  });
});

describe('DataTable', () => {
  const columns = [
    { id: 'name', header: 'Vendor', cell: (r: { name: string; amount: number }) => r.name },
    {
      id: 'amount',
      header: 'Amount',
      cell: (r: { name: string; amount: number }) => formatMoney(r.amount),
      numeric: true,
    },
  ] as const;

  it('shows rows with a label on each cell for the stacked layout', () => {
    render(
      <DataTable
        caption="Held invoices"
        columns={columns}
        rows={[{ name: 'Gulf Star', amount: 138_000 }]}
        rowKey={(r) => r.name}
        empty="Nothing on hold"
      />,
    );
    expect(screen.getByRole('table', { name: 'Held invoices' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveClass('fd-num');
    const cell = screen.getByRole('cell', { name: 'KWD 138K' });
    expect(cell).toHaveAttribute('data-label', 'Amount');
  });

  it('shows the empty message instead of a table when there are no rows', () => {
    render(
      <DataTable
        caption="Held invoices"
        columns={columns}
        rows={[]}
        rowKey={(r) => r.name}
        empty="Nothing on hold"
      />,
    );
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('Nothing on hold')).toBeInTheDocument();
  });

  it('can hide its caption visually and keep it for screen readers', () => {
    render(
      <DataTable
        caption="Held"
        captionHidden
        columns={columns}
        rows={[{ name: 'A', amount: 1 }]}
        rowKey={(r) => r.name}
        empty="-"
      />,
    );
    expect(screen.getByText('Held')).toHaveClass('fd-visually-hidden');
  });
});

describe('useCountUp', () => {
  it('shows the target at once when the device asks for reduced motion', () => {
    setDeviceMedia([REDUCED_MOTION_QUERY]);
    const { result } = renderHook(() => useCountUp(1234));
    expect(result.current).toBe(1234);
  });

  it('counts up and ends exactly on the target', () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    const { result } = renderHook(() => useCountUp(1000, 700));
    expect(result.current).toBe(0);
    const run = (time: number) => {
      act(() => {
        frames.shift()?.(time);
      });
    };
    run(0);
    run(350);
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThan(1000);
    run(700);
    expect(result.current).toBe(1000);
    expect(frames).toHaveLength(0);
  });

  it('counts down to negative values too', () => {
    setDeviceMedia([REDUCED_MOTION_QUERY]);
    const { result } = renderHook(() => useCountUp(-46_000));
    expect(result.current).toBe(-46_000);
  });
});

describe('KpiTile', () => {
  it('gives screen readers the exact figure, with status words', () => {
    setDeviceMedia([REDUCED_MOTION_QUERY]);
    render(
      <KpiTile
        label="Net profit"
        value={298_000}
        format={formatMoney}
        detail="KWD 46K below budget"
        status={{ tone: 'bad', text: 'Below budget' }}
      />,
    );
    expect(screen.getByText('Net profit')).toBeInTheDocument();
    expect(screen.getByText('KWD 298K', { selector: '.fd-visually-hidden' })).toBeInTheDocument();
    expect(screen.getByText('Below budget')).toHaveClass('fd-tag--bad');
  });

  it('says there is no data when the value is null', () => {
    render(<KpiTile label="Days to collect" value={null} format={String} />);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });
});

describe('Drawer', () => {
  it('shows its title and content as a dialog and closes with its button or Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    inFluent(
      <Drawer open onClose={onClose} title="Appearance">
        <p>Content</p>
      </Drawer>,
    );
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Appearance');
    expect(screen.getByText('Content')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('renders nothing while closed', () => {
    inFluent(
      <Drawer open={false} onClose={() => undefined} title="Appearance">
        <p>Content</p>
      </Drawer>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
