import { configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { SampleDataService } from '@/data/sample/SampleDataService';
import { memoryStorage } from '@/test/memoryStorage';
import { download } from './download';

vi.mock('@/charts/echarts', () => ({
  createChart: () => ({
    setOption: () => undefined,
    resize: () => undefined,
    on: () => undefined,
    off: () => undefined,
    dispose: () => undefined,
  }),
}));
vi.mock('@fluentui/react-components', async (original) => {
  const { DialogStandIn, SurfaceStandIn } = await import('@/test/dialogStandIns');
  return {
    ...(await original<typeof import('@fluentui/react-components')>()),
    Dialog: DialogStandIn,
    DialogSurface: SurfaceStandIn,
  };
});
vi.mock('./download', async (original) => ({
  ...(await original<typeof import('./download')>()),
  download: vi.fn(),
}));

// Each test renders the whole app; under a full parallel run that is slow.
configure({ asyncUtilTimeout: 5000 });
vi.setConfig({ testTimeout: 30_000 });

async function openBuilder(service = new SampleDataService()) {
  window.history.replaceState(null, '', '#role=cfo');
  render(<App service={service} storage={memoryStorage()} />);
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Create presentation' }));
  const dialog = await screen.findByRole('dialog', { name: 'Create a presentation' });
  await within(dialog).findByText('Slide 1 of 7');
  return { user, dialog: within(dialog) };
}

afterEach(() => {
  window.history.replaceState(null, '', '#');
  vi.mocked(download).mockReset();
});

describe('presentation builder', () => {
  it('is on the CFO screen only', async () => {
    window.history.replaceState(null, '', '#role=ap');
    render(<App service={new SampleDataService()} storage={memoryStorage()} />);
    await screen.findByRole('main', { name: 'AP Manager' });
    expect(screen.queryByRole('button', { name: 'Create presentation' })).toBeNull();
  });

  it('changes slides with the audience, and shows a slide when it is added', async () => {
    const { user, dialog } = await openBuilder();
    await user.selectOptions(dialog.getByLabelText('Audience'), 'Bank or lender meeting');
    expect(dialog.getByText('Slide 1 of 5')).toBeInTheDocument();
    expect(dialog.getByLabelText('Title')).toHaveValue('Bank or lender meeting');

    await user.click(dialog.getByRole('checkbox', { name: 'My own slide' }));
    expect(dialog.getByText('Slide 6 of 6')).toBeInTheDocument();
    await user.type(dialog.getByLabelText('My slide title'), 'Next steps');
    await user.type(dialog.getByLabelText('My points, one per line'), 'First{Enter}Second');
    expect(dialog.getByRole('heading', { name: 'Next steps' })).toBeInTheDocument();
    expect(dialog.getByText('Second')).toBeInTheDocument();
  });

  it('moves a slide and keeps focus on the button', async () => {
    const { user, dialog } = await openBuilder();
    const up = dialog.getByRole('button', { name: 'Move Key figures up' });
    await user.click(up);
    expect(dialog.getByText('Slide 2 of 7')).toBeInTheDocument();
    expect(dialog.getByRole('heading', { name: 'Revenue is 1.7% below budget' })).toBeVisible();
    expect(dialog.getByRole('button', { name: 'Move Key figures up' })).toHaveFocus();
  });

  it('offers the figures of a chart as a table', async () => {
    const { user, dialog } = await openBuilder();
    for (let i = 0; i < 3; i++) await user.click(dialog.getByRole('button', { name: 'Next' }));
    await user.click(dialog.getByRole('button', { name: 'Show table' }));
    expect(dialog.getByRole('cell', { name: '298K' })).toBeInTheDocument();
  });

  it('creates the file and says so', async () => {
    const { user, dialog } = await openBuilder();
    await user.click(dialog.getByRole('button', { name: 'Download PowerPoint' }));
    expect(await dialog.findByText('Board meeting.pptx is ready.')).toBeInTheDocument();
    expect(download).toHaveBeenCalledWith('Board meeting.pptx', expect.anything());
  });

  it('says when the file could not be created', async () => {
    const { user, dialog } = await openBuilder();
    vi.mocked(download).mockImplementation(() => {
      throw new Error('blocked');
    });
    await user.click(dialog.getByRole('button', { name: 'Download PowerPoint' }));
    expect(
      await dialog.findByText('The presentation could not be created. Try again.'),
    ).toBeInTheDocument();
  });

  it('keeps the choices when it is closed, and shows a failed load', async () => {
    const service = new SampleDataService();
    const { user, dialog } = await openBuilder(service);
    await user.clear(dialog.getByLabelText('Title'));
    await user.type(dialog.getByLabelText('Title'), 'My deck');
    await user.click(dialog.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    vi.spyOn(service, 'getBudgets').mockRejectedValue(new Error('offline'));
    await user.click(await screen.findByRole('button', { name: 'Create presentation' }));
    const again = within(await screen.findByRole('dialog'));
    expect(again.getByLabelText('Title')).toHaveValue('My deck');
    expect(await again.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
