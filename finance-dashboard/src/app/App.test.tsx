import { configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { DataService } from '@/data/DataService';
import { SampleDataService } from '@/data/sample/SampleDataService';
import { STORAGE_KEY } from '@/features/appearance/preferences';
import { memoryStorage } from '@/test/memoryStorage';
import { App } from './App';

vi.mock('@/components/Drawer', async () => ({
  Drawer: (await import('@/test/dialogStandIns')).DrawerStandIn,
}));

// Each test renders the whole app; under a full parallel run that is slow.
configure({ asyncUtilTimeout: 5000 });
vi.setConfig({ testTimeout: 30_000 });

function setup(service: DataService = new SampleDataService(), storage = memoryStorage()) {
  render(<App service={service} storage={storage} />);
  return { user: userEvent.setup(), storage };
}

afterEach(() => {
  document.documentElement.removeAttribute('style');
  document.documentElement.removeAttribute('data-mode');
});

describe('App shell', () => {
  it('opens on the Finance Manager screen with the header and filters', async () => {
    setup();
    expect(await screen.findByRole('main', { name: 'Finance Manager' })).toBeInTheDocument();
    const roles = screen.getByRole('group', { name: 'Role' });
    expect(
      within(roles)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['Finance Manager', 'AP Manager', 'CFO']);
    expect(within(roles).getByRole('button', { name: 'Finance Manager' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Finance workspace')).toBeInTheDocument();
    expect(screen.getByText('Sample data. Amounts in KWD. As at 23 Dec 2026')).toBeInTheDocument();
  });

  it('lists all entities first, then the user’s entities, and both periods', async () => {
    setup();
    const entity = await screen.findByLabelText('Legal entity');
    expect(
      within(entity)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['All entities', 'Kuwait', 'Saudi Arabia', 'UAE', 'Qatar']);
    const period = screen.getByLabelText('Period');
    expect(
      within(period)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['November 2026', 'Year to date']);
  });

  it('switches role', async () => {
    const { user } = setup();
    await user.click(await screen.findByRole('button', { name: 'CFO' }));
    expect(screen.getByRole('main', { name: 'CFO' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CFO' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows only the roles the user has, and no switch for one role', async () => {
    const service = new SampleDataService();
    vi.spyOn(service, 'getUserContext').mockResolvedValue({
      displayName: 'AP user',
      roles: ['ap'],
      entities: ['KW'],
    });
    setup(service);
    expect(await screen.findByRole('main', { name: 'AP Manager' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Role' })).not.toBeInTheDocument();
    const entity = screen.getByLabelText('Legal entity');
    expect(
      within(entity)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['All entities', 'Kuwait']);
  });

  it('says so when the user has no role', async () => {
    const service = new SampleDataService();
    vi.spyOn(service, 'getUserContext').mockResolvedValue({
      displayName: 'Nobody',
      roles: [],
      entities: [],
    });
    setup(service);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You do not have a role in this dashboard.',
    );
  });

  it('says so when the dashboard cannot load', async () => {
    const service = new SampleDataService();
    vi.spyOn(service, 'getSettings').mockRejectedValue(new Error('offline'));
    setup(service);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your dashboard could not be loaded.',
    );
  });

  it('starts light, switches to dark from the header, and remembers it', async () => {
    const { user, storage } = setup();
    expect(document.documentElement.dataset.mode).toBe('light');
    await user.click(await screen.findByRole('button', { name: 'Dark mode' }));
    expect(document.documentElement.dataset.mode).toBe('dark');
    expect(screen.getByRole('button', { name: 'Light mode' })).toBeInTheDocument();
    await waitFor(() => {
      expect(JSON.parse(storage.store.get(STORAGE_KEY) ?? '{}')).toMatchObject({ mode: 'dark' });
    });
  });

  it('opens and closes Appearance', async () => {
    const { user } = setup();
    await user.click(await screen.findByRole('button', { name: 'Appearance' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Colour palette' })).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('applies the theme as CSS variables', async () => {
    setup();
    await screen.findByRole('heading', { level: 1 });
    expect(document.documentElement.style.getPropertyValue('--fd-accent')).toBe('#1b7bb0');
    expect(document.documentElement.style.getPropertyValue('--fd-font')).toMatch(/^"Red Hat Text"/);
  });
});
