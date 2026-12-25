import { render, screen, within } from '@testing-library/react';
import { SampleDataService } from '@/data/sample/SampleDataService';
import { App } from '@/app/App';
import { memoryStorage } from '@/test/memoryStorage';

// Charts are tested in src/charts; here only the sections around them matter.
vi.mock('@/charts/echarts', () => ({
  createChart: () => ({
    setOption: () => undefined,
    resize: () => undefined,
    on: () => undefined,
    off: () => undefined,
    dispose: () => undefined,
  }),
}));

/** Sample data where the bank account source fails. */
class BanksFail extends SampleDataService {
  override getBankAccounts(): Promise<never> {
    return Promise.reject(new Error('Bank accounts are not available'));
  }
}

/** Sample data with nothing in any list. */
class NothingToShow extends SampleDataService {
  override getApprovals() {
    return Promise.resolve([]);
  }
  override getHeldInvoices() {
    return Promise.resolve([]);
  }
  override getPaymentRuns() {
    return Promise.resolve([]);
  }
  override getOverdueCustomers() {
    return Promise.resolve([]);
  }
  override getOverdueVendors() {
    return Promise.resolve([]);
  }
  override getBankAccounts() {
    return Promise.resolve([]);
  }
  override getBudgets() {
    return Promise.resolve([]);
  }
}

function show(service: SampleDataService, role: 'fm' | 'ap' | 'cfo') {
  window.history.replaceState(null, '', `#role=${role}`);
  render(<App service={service} storage={memoryStorage()} />);
}

const panel = (title: string) => screen.getByRole('region', { name: title });

afterEach(() => {
  window.history.replaceState(null, '', '#');
});

describe('role screens', () => {
  it('opens the role named in the address', async () => {
    show(new SampleDataService(), 'cfo');
    expect(await screen.findByRole('main', { name: 'CFO' })).toBeInTheDocument();
  });

  it('keeps working when one data source fails', async () => {
    show(new BanksFail(), 'fm');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: '11 approvals are waiting, 4 for more than 5 days.',
      }),
    ).toBeInTheDocument();
    expect(await within(panel('Bank accounts')).findByRole('alert')).toHaveTextContent(
      'could not be loaded',
    );
    // The key figures need bank balances too, so they fail; every other section still loads.
    expect(
      await within(panel('Other approvals')).findByText(/Budget revision: Marketing/),
    ).toBeInTheDocument();
    expect(
      await within(panel('Budget used, year to date')).findByText('Marketing'),
    ).toBeInTheDocument();
    expect(within(panel('Other approvals')).queryByRole('alert')).toBeNull();
    expect(screen.getAllByRole('alert')).toHaveLength(2);
  });

  it('shows an empty message for every list on the Finance Manager screen', async () => {
    show(new NothingToShow(), 'fm');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'No approvals are waiting.' }),
    ).toBeInTheDocument();
    expect(
      await within(panel('Other approvals')).findByText('Nothing is waiting for this selection.'),
    ).toBeInTheDocument();
    expect(
      await within(panel('Budget used, year to date')).findByText('No department budgets are set.'),
    ).toBeInTheDocument();
    expect(
      await within(panel('Bank accounts')).findByText('No bank accounts for this selection.'),
    ).toBeInTheDocument();
  });

  it('shows an empty message for every list on the AP Manager screen', async () => {
    show(new NothingToShow(), 'ap');
    expect(
      await screen.findByText('No payment run is planned for this selection.'),
    ).toBeInTheDocument();
    expect(
      await within(panel('Invoices waiting for approval')).findByText(
        'Nothing is waiting for this selection.',
      ),
    ).toBeInTheDocument();
    expect(
      await within(panel('Largest overdue vendors')).findByText(
        'No vendors are overdue for this selection.',
      ),
    ).toBeInTheDocument();
  });

  it('shows an empty message for every list on the CFO screen', async () => {
    show(new NothingToShow(), 'cfo');
    await screen.findByRole('heading', { level: 1, name: /Cash/ });
    expect(
      await within(panel('Other high-value approvals')).findByText(
        'Nothing is waiting for this selection.',
      ),
    ).toBeInTheDocument();
    expect(
      await within(panel('Largest overdue customers')).findByText(
        'No customers are overdue for this selection.',
      ),
    ).toBeInTheDocument();
  });

  it('shows the purchase orders and invoices on hold built in step 6', async () => {
    show(new SampleDataService(), 'ap');
    await screen.findByRole('main', { name: 'AP Manager' });
    expect(
      await within(panel('Purchase order approvals')).findByRole('button', {
        name: /Najd Security Services/,
      }),
    ).toBeInTheDocument();
    expect(
      await within(panel('Invoices on hold')).findByRole('button', {
        name: /Desert Line Logistics/,
      }),
    ).toBeInTheDocument();
  });

  it('shows debt and covenants to the CFO', async () => {
    show(new SampleDataService(), 'cfo');
    await screen.findByRole('main', { name: 'CFO' });
    const debt = panel('Debt and covenants');
    expect(await within(debt).findByText('KWD 5.70M')).toBeInTheDocument();
    expect(await within(debt).findByText('Near the limit')).toBeInTheDocument();
    expect(within(debt).getAllByText('15 Jan 2027')).toHaveLength(3);
  });

  it('shows each role its own emails', async () => {
    show(new SampleDataService(), 'ap');
    await screen.findByRole('main', { name: 'AP Manager' });
    const emails = panel('Emails that need action');
    expect(
      await within(emails).findByRole('button', { name: /Our bank details have changed/ }),
    ).toBeInTheDocument();
    expect(within(emails).queryByText(/Dispute on invoice CINV-5521/)).not.toBeInTheDocument();
  });

  it('offers the assistant on every screen', async () => {
    show(new SampleDataService(), 'ap');
    expect(await screen.findByRole('button', { name: 'Finance assistant' })).toBeInTheDocument();
  });
});
