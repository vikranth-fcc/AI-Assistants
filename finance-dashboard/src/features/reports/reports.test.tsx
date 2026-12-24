import {
  configure,
  render,
  screen,
  waitFor,
  within,
  type BoundFunctions,
  type queries,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { SampleDataService } from '@/data/sample/SampleDataService';
import { reports } from '@/data/sample/reports';
import type { Role } from '@/domain/types';
import { memoryStorage } from '@/test/memoryStorage';
import { listReports, parsePins, PINS_KEY, togglePin } from './pins';

vi.mock('@/charts/echarts', () => ({
  createChart: () => ({
    setOption: () => undefined,
    resize: () => undefined,
    on: () => undefined,
    off: () => undefined,
    dispose: () => undefined,
  }),
}));

vi.mock('@/components/Drawer', async () => ({
  Drawer: (await import('@/test/dialogStandIns')).DrawerStandIn,
}));

// Each test renders the whole app; under a full parallel run that is slow.
configure({ asyncUtilTimeout: 5000 });
vi.setConfig({ testTimeout: 30_000 });

async function show(role: Role, storage = memoryStorage()) {
  window.history.replaceState(null, '', `#role=${role}`);
  render(<App service={new SampleDataService()} storage={storage} />);
  const panel = within(await screen.findByRole('region', { name: 'Reports' }));
  await panel.findAllByRole('listitem');
  return { user: userEvent.setup(), panel, storage };
}
const names = (panel: BoundFunctions<typeof queries>) =>
  panel.getAllByRole('listitem').map((li) => within(li).getAllByRole('button')[0]?.textContent);

/** Closes the drawer and waits until the page behind it can be used again. */
async function close(user: ReturnType<typeof userEvent.setup>) {
  await user.keyboard('{Escape}');
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  await screen.findByRole('region', { name: 'Reports' });
}

afterEach(() => {
  window.history.replaceState(null, '', '#');
});

describe('pins', () => {
  it('starts with the default pins and changes one role only', () => {
    expect(listReports('ap', reports.ap, {}).filter((r) => r.pinned)).toHaveLength(6);
    const pins = togglePin('ap', 'vendorList', reports.ap, {});
    expect(listReports('ap', reports.ap, pins).filter((r) => r.pinned)).toHaveLength(7);
    expect(pins.fm).toBeUndefined();
    expect(togglePin('ap', 'vendorList', reports.ap, pins).ap).not.toContain('vendorList');
  });

  it('ignores stored pins that are not valid', () => {
    expect(parsePins('not json')).toEqual({});
    expect(parsePins('null')).toEqual({});
    expect(parsePins('{"ap":["vendorList","unknown",4],"cfo":"x","other":[]}')).toEqual({
      ap: ['vendorList'],
    });
  });
});

describe('reports section', () => {
  it.each([
    ['fm', 12, 'Trial balance'],
    ['ap', 9, 'Vendor ageing'],
    ['cfo', 10, 'Income statement'],
  ] as const)('lists the reports of %s', async (role, count, first) => {
    const { panel } = await show(role);
    expect(names(panel)).toHaveLength(count);
    expect(names(panel)[0]).toBe(first);
    expect(panel.getAllByRole('button', { pressed: true })).toHaveLength(6);
  });

  it('moves a report up when it is pinned, keeps focus, and remembers it', async () => {
    const { user, panel, storage } = await show('ap');
    expect(names(panel).indexOf('Vendor list')).toBe(8);
    await user.click(panel.getByRole('button', { name: 'Pin: Vendor list' }));
    expect(names(panel).indexOf('Vendor list')).toBe(6);
    const pin = panel.getByRole('button', { name: 'Pinned: Vendor list' });
    expect(pin).toHaveAttribute('aria-pressed', 'true');
    expect(pin).toHaveFocus();
    expect(storage.store.get(PINS_KEY)).toContain('vendorList');
  });

  it('uses the stored pins', async () => {
    const { panel } = await show(
      'cfo',
      memoryStorage({ [PINS_KEY]: '{"cfo":["managementPack"]}' }),
    );
    expect(names(panel)[0]).toBe('Monthly management pack');
  });

  it('says so when pins cannot be saved', async () => {
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new Error('full');
    };
    const { user, panel } = await show('ap', storage);
    await user.click(panel.getByRole('button', { name: 'Pin: Vendor list' }));
    expect(panel.getByRole('status')).toHaveTextContent('could not be saved');
  });

  it('shows a preview where the app has the data, and says so where it does not', async () => {
    const { user, panel } = await show('fm');
    await user.click(panel.getByRole('button', { name: 'Vendor ageing' }));
    const dialog = within(await screen.findByRole('dialog'));
    expect(await dialog.findByRole('columnheader', { name: 'Payables' })).toBeInTheDocument();
    expect(dialog.getByText('KWD thousands, as at 23 Dec 2026')).toBeInTheDocument();
    expect(dialog.getByText(/opens the full report in D365/)).toBeInTheDocument();
    await close(user);
    await user.click(panel.getByRole('button', { name: 'Trial balance' }));
    expect(
      await within(await screen.findByRole('dialog')).findByText(
        'This report has no preview here.',
      ),
    ).toBeInTheDocument();
  });

  it.each([
    ['fm', ['Customer ageing', 'Bank reconciliation', 'Budget vs actual', 'Payments due']],
    ['ap', ['Invoice matching details', 'Payment proposal']],
    [
      'cfo',
      ['Income statement', 'Results by entity', 'Cash flow forecast', 'Top overdue customers'],
    ],
  ] as const)('every preview of %s loads', async (role, titles) => {
    const { user, panel } = await show(role);
    for (const title of titles) {
      await user.click(panel.getByRole('button', { name: title }));
      const dialog = within(await screen.findByRole('dialog'));
      expect(dialog.getByRole('heading', { name: 'Preview' })).toBeInTheDocument();
      await waitFor(() => {
        expect(dialog.queryAllByRole('table').length + dialog.queryAllByRole('img').length).toBe(1);
      });
      expect(dialog.queryByRole('alert')).toBeNull();
      await close(user);
    }
  });
});
