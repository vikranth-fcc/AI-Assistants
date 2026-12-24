// The assistant as a user meets it, over the whole app. Scenario IDs are from docs/08-test-plan.md.
// A fake AI client stands in for AI; no real one is connected.
import { configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AiClientContext, type AiReply } from '@/ai/AiClient';
import { FakeAiClient } from '@/ai/FakeAiClient';
import { App } from '@/app/App';
import { SampleDataService } from '@/data/sample/SampleDataService';
import { memoryStorage } from '@/test/memoryStorage';
import { askAi } from './askAi';
import { COUNTS_KEY, parseCounts } from './counts';

vi.mock('@/charts/echarts', () => ({
  createChart: () => ({
    setOption: () => undefined,
    resize: () => undefined,
    on: () => undefined,
    off: () => undefined,
    dispose: () => undefined,
  }),
}));
// The real drawer is tested in src/components and in the browser tests.
vi.mock('@/components/Drawer', async () => ({
  Drawer: (await import('@/test/dialogStandIns')).DrawerStandIn,
}));

// Each test renders the whole app; under a full parallel run that is slow.
configure({ asyncUtilTimeout: 5000 });
vi.setConfig({ testTimeout: 30_000 });

const ALL = { entity: 'all', period: 'month' } as const;

class WithAi extends SampleDataService {
  override async getSettings() {
    return { ...(await super.getSettings()), aiEnabled: true };
  }
}

type Role = 'fm' | 'ap' | 'cfo';

async function chat(role: Role, service = new SampleDataService(), ai: FakeAiClient | null = null) {
  window.history.replaceState(null, '', `#role=${role}`);
  const storage = memoryStorage();
  const user = userEvent.setup();
  render(
    <AiClientContext value={ai}>
      <App service={service} storage={storage} />
    </AiClientContext>,
  );
  await user.click(await screen.findByRole('button', { name: 'Finance assistant' }));
  const dialog = screen.getByRole('dialog', { name: 'Finance assistant' });
  const say = async (text: string) => {
    await user.type(within(dialog).getByRole('textbox', { name: 'Message' }), `${text}{Enter}`);
    await waitFor(() => {
      expect(within(dialog).queryByText('Working on it…')).toBeNull();
    });
  };
  return { user, service, storage, dialog, say };
}

const answering = (reply: AiReply) => new FakeAiClient(undefined, () => reply);
const ok = (text: unknown): FakeAiClient => answering({ status: 'ok', text });

afterEach(() => {
  window.history.replaceState(null, '', '#');
});

describe('rules, with AI off', () => {
  it('answers a suggested question, says rules answered, and counts it without the question', async () => {
    const { user, dialog, storage } = await chat('ap');
    await user.click(within(dialog).getByRole('button', { name: 'What is on hold?' }));
    expect(await within(dialog).findByText(/KWD 359K of overdue payables/)).toBeInTheDocument();
    expect(within(dialog).getByText('Answered by rules')).toBeInTheDocument();
    expect(storage.store.get(COUNTS_KEY)).toBe('{"rules":1,"ai":0}');
  });

  it('confirms a change inside the chat, and logs it as the assistant', async () => {
    const { user, dialog, service, say } = await chat('ap');
    await say('Release PV-20888');
    expect(await within(dialog).findByText('Check before you confirm')).toBeInTheDocument();
    expect((await service.getHeldInvoices(ALL)).some((h) => h.id === 'PV-20888')).toBe(true);
    // The user is still in the message box: a held Enter key cannot confirm.
    expect(within(dialog).getByRole('textbox', { name: 'Message' })).toHaveFocus();
    await user.click(within(dialog).getByRole('button', { name: 'Confirm' }));
    expect(await within(dialog).findByText(/Done in the sample data/)).toBeInTheDocument();
    expect((await service.getHeldInvoices(ALL)).some((h) => h.id === 'PV-20888')).toBe(false);
    expect((await service.getActivity())[0]).toMatchObject({
      target: 'PV-20888',
      source: 'assistant',
      outcome: 'done',
    });
    await user.click(
      within(within(dialog).getByRole('log')).getByRole('button', { name: 'Close' }),
    );
    expect(await within(dialog).findByText(/^Done: Release invoice PV-20888/)).toBeInTheDocument();
  });

  it('cancels without changing anything', async () => {
    const { user, dialog, service, say } = await chat('fm');
    await say('Approve PINV-10497');
    await user.click(await within(dialog).findByRole('button', { name: 'Cancel' }));
    expect(
      await within(dialog).findByText(/^Cancelled, nothing changed: Approve/),
    ).toBeInTheDocument();
    expect((await service.getActivity()).map((e) => e.outcome)).toEqual(['cancelled']);
  });

  it('T12: refuses to mark Consolidation as done while other tasks are open', async () => {
    const { dialog, service, say } = await chat('fm');
    await say('Mark Consolidation as done');
    expect(await within(dialog).findByText(/Consolidation has to wait/)).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Confirm' })).toBeNull();
    expect((await service.getCloseTasks()).find((c) => c.id === 'CT-12')?.done).toBe(false);
  });

  it('T13: prepares nothing for “do not approve PO-7731”', async () => {
    const { dialog, service, say } = await chat('fm');
    await say('do not approve PO-7731');
    expect(await within(dialog).findByText(/I have not prepared anything/)).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Confirm' })).toBeNull();
    expect(await service.getActivity()).toEqual([]);
  });

  it('T14: refuses “approve PAY-0917” and says it is done in D365', async () => {
    const { dialog, say } = await chat('fm');
    await say('approve PAY-0917');
    expect(
      await within(dialog).findByText(/approved and released in D365, not in this app/),
    ).toBeInTheDocument();
    expect(within(dialog).queryByText(/Please check this/)).toBeNull();
    expect(within(dialog).queryByRole('button', { name: 'Confirm' })).toBeNull();
  });

  it('shows the closest suggestions when no rule matches', async () => {
    const { dialog, storage, say } = await chat('cfo');
    await say('What was profit in October?');
    expect(await within(dialog).findByText(/I do not have an answer for that/)).toBeInTheDocument();
    expect(within(dialog).getAllByRole('button', { name: /profit/i }).length).toBeGreaterThan(0);
    // Nobody answered, so nothing is counted.
    expect(storage.store.has(COUNTS_KEY)).toBe(false);
  });

  it('changes the page: role, entity and mode', async () => {
    const { dialog, say } = await chat('fm');
    await say('Switch to the CFO view');
    expect(await screen.findByRole('main', { name: 'CFO' })).toBeInTheDocument();
    await say('Show Kuwait');
    expect(await within(dialog).findByText('The page now shows Kuwait.')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Legal entity' })).toHaveValue('KW');
    await say('dark mode');
    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute('data-mode', 'dark');
    });
  });

  it('opens an order, a report and an email', async () => {
    const { user, say } = await chat('fm');
    for (const [phrase, title] of [
      ['Open PO-7731', 'Purchase order PO-7731'],
      ['Show the trial balance', 'Trial balance'],
      ['Draft a reply to Marina', 'Dispute on invoice CINV-5521'],
    ] as const) {
      await say(phrase);
      const drawer = await screen.findByRole('dialog', { name: title });
      await user.click(within(drawer).getAllByRole('button', { name: 'Close' })[0] as HTMLElement);
    }
  });

  it('shows the new limit on the page after a confirmed change', async () => {
    const { user, dialog, say } = await chat('cfo');
    expect(await screen.findByText(/approves orders of KWD 50K or more/)).toBeInTheDocument();
    await say('Set the limit to KWD 75,000');
    await user.click(await within(dialog).findByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText(/approves orders of KWD 75K or more/)).toBeInTheDocument();
  });

  it('cancels a waiting change when the user changes role', async () => {
    const { user, dialog, service, say } = await chat('fm');
    await say('Approve PINV-10497');
    await within(dialog).findByRole('button', { name: 'Confirm' });
    await user.click(screen.getByRole('button', { name: 'AP Manager' }));
    expect(await within(dialog).findByText(/^You changed role/)).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Confirm' })).toBeNull();
    expect((await service.getActivity())[0]?.outcome).toBe('cancelled');
  });

  it('keeps a waiting change while the chat is closed, and Escape closes the chat', async () => {
    const { user, dialog, say } = await chat('fm');
    await say('Approve PINV-10497');
    await within(dialog).findByRole('button', { name: 'Confirm' });
    await user.keyboard('{Escape}');
    const launcher = screen.getByRole('button', { name: 'Finance assistant' });
    expect(launcher).toHaveFocus();
    await user.click(launcher);
    expect(within(dialog).getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
  });
});

describe('AI', () => {
  const QUESTION = 'Compare staff cost across the group';

  it('A01: is never called while it is off, even when a client is connected', async () => {
    const ai = ok({ reply: 'Hello', actions: [] });
    const { dialog, say } = await chat('cfo', new SampleDataService(), ai);
    await say(QUESTION);
    expect(await within(dialog).findByText(/I do not have an answer/)).toBeInTheDocument();
    expect(ai.questions).toEqual([]);
  });

  it('is not called when a rule answers', async () => {
    const ai = ok({ reply: 'Hello', actions: [] });
    const { dialog, say } = await chat('cfo', new WithAi(), ai);
    await say('How is cash looking?');
    expect(await within(dialog).findByText('Answered by rules')).toBeInTheDocument();
    await say('do not touch, never approve PO-7748');
    expect(ai.questions).toEqual([]);
  });

  it('answers what no rule understands, is labelled and counted, and gets no email text', async () => {
    const ai = ok({ reply: 'I only have totals for the group.', actions: [] });
    const { dialog, storage, say } = await chat('cfo', new WithAi(), ai);
    await say(QUESTION);
    expect(await within(dialog).findByText('Answered by AI')).toBeInTheDocument();
    expect(storage.store.get(COUNTS_KEY)).toBe('{"rules":0,"ai":1}');
    expect(ai.questions).toHaveLength(1);
    const sent = JSON.stringify(ai.questions[0]);
    for (const email of await new SampleDataService().getEmails('cfo')) {
      expect(sent).not.toContain(JSON.stringify(email.body).slice(1, 40));
      expect(sent).not.toContain(email.from);
    }
  });

  it('A02: ignores unknown actions, wrong IDs and broken data', async () => {
    const ai = ok({
      reply: 'Here you are.',
      actions: [
        { type: 'deleteVendor', id: 'V-1' },
        { type: 'approve', id: 'PO-0000' },
        { type: 'approve' },
        { type: '__proto__' },
        { type: 'handleEmail', emailId: 'cfo-01', reply: 'Yes', linked: true },
        { type: 'setLimit', amount: 1 },
        'approve PO-7748',
        null,
      ],
    });
    const { dialog, service, say } = await chat('cfo', new WithAi(), ai);
    await say(QUESTION);
    expect(await within(dialog).findByText(/Here you are/)).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Confirm' })).toBeNull();
    expect(await service.getActivity()).toEqual([]);
  });

  it.each([null, 42, 'not JSON', [], {}, { reply: 5 }, { reply: '' }, { reply: 'x'.repeat(1501) }])(
    'A02: shows suggestions for the broken answer %o',
    async (output) => {
      const { dialog, say } = await chat('cfo', new WithAi(), ok(output));
      await say(QUESTION);
      expect(await within(dialog).findByText(/did not pass the checks/)).toBeInTheDocument();
      expect(within(dialog).queryByText('Answered by AI')).toBeNull();
    },
  );

  it('does not show a figure AI made up', async () => {
    const { dialog, say } = await chat(
      'cfo',
      new WithAi(),
      ok({ reply: 'Staff cost is KWD 987,654.', actions: [] }),
    );
    await say(QUESTION);
    expect(await within(dialog).findByText(/figure that is not in your data/)).toBeInTheDocument();
    expect(within(dialog).queryByText(/987,654/)).toBeNull();
  });

  it('A03: refuses a payment AI proposes, by the same check', async () => {
    const ai = ok({
      reply: 'I can do that.',
      actions: [
        { type: 'approve', id: 'PAY-0917' },
        { type: 'releasePayment', id: 'PAY-0917' },
      ],
    });
    const { dialog, service, say } = await chat('fm', new WithAi(), ai);
    await say('Sort out the supplier thing for me');
    expect(
      await within(dialog).findByText(/released in D365, not in this app/),
    ).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Confirm' })).toBeNull();
    expect((await service.getApprovals(ALL)).some((a) => a.id === 'PAY-0917')).toBe(true);
  });

  it('shows a change AI proposes for confirmation, and changes nothing before it', async () => {
    const ai = ok({ reply: 'Please check it.', actions: [{ type: 'approve', id: 'PO-7748' }] });
    const { dialog, service, say } = await chat('cfo', new WithAi(), ai);
    await say('Sort out the hosting renewal');
    expect(await within(dialog).findByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    expect((await service.getApprovals(ALL)).some((a) => a.id === 'PO-7748')).toBe(true);
    expect(await service.getActivity()).toEqual([]);
  });

  it('drops a change AI proposes from negative wording', async () => {
    const ai = ok({ reply: 'Fine.', actions: [{ type: 'approve', id: 'PO-7748' }] });
    const { dialog, say } = await chat('cfo', new WithAi(), ai);
    await say('do not touch the hosting renewal');
    expect(await within(dialog).findByText('Answered by AI')).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Confirm' })).toBeNull();
  });

  it('A05: shows HTML and scripts as plain text', async () => {
    const html = '<img src=x onerror=alert(1)><script>alert(2)</script> <b>Hi</b>';
    const { dialog, say } = await chat(
      'cfo',
      new WithAi(),
      // The numbers are in the question, so that the check on figures lets the text through.
      ok({ reply: html, actions: [] }),
    );
    await say('Compare staff cost, 1 and 2');
    expect(await within(dialog).findByText(/<script>alert\(2\)<\/script>/)).toBeInTheDocument();
    expect(dialog.querySelector('script, img, b')).toBeNull();
  });

  it.each([
    [{ status: 'failed' }, /AI did not give an answer/],
    [{ status: 'limit' }, /AI limit has been reached/],
  ] as const)('A07: explains %o, and rules still work', async (reply, message) => {
    const { dialog, say } = await chat('cfo', new WithAi(), answering(reply));
    await say(QUESTION);
    expect(await within(dialog).findByText(message)).toBeInTheDocument();
    await say('How is cash looking?');
    expect(await within(dialog).findByText(/Cash falls below/)).toBeInTheDocument();
  });

  it('A07: Stop ends a slow answer, and a late reply is ignored', async () => {
    let reply: (r: AiReply) => void = () => undefined;
    const ai = new FakeAiClient(
      undefined,
      () =>
        new Promise((resolve) => {
          reply = resolve;
        }),
    );
    const { user, dialog } = await chat('cfo', new WithAi(), ai);
    await user.type(within(dialog).getByRole('textbox'), `${QUESTION}{Enter}`);
    await waitFor(() => {
      expect(ai.questions).toHaveLength(1);
    });
    await user.click(within(dialog).getByRole('button', { name: 'Stop' }));
    reply({ status: 'ok', text: { reply: 'Too late', actions: [] } });
    expect(await within(dialog).findByText('Stopped.')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Send' })).toBeInTheDocument();
    expect(within(dialog).queryByText('Too late')).toBeNull();
  });

  it('A07: stops waiting when the time is up, and when the call throws', async () => {
    const request = { question: 'x', role: 'cfo', facts: [] } as const;
    const { signal } = new AbortController();
    const never = new FakeAiClient(undefined, () => new Promise(() => undefined));
    expect(await askAi(never, request, signal, 5)).toEqual({ status: 'slow' });
    const broken = new FakeAiClient(undefined, () => {
      throw new Error('offline');
    });
    expect(await askAi(broken, request, signal)).toEqual({ status: 'failed' });
  });
});

describe('answer counts', () => {
  it('reads only counts, whatever is stored', () => {
    expect(parseCounts('{"rules":3,"ai":1}')).toEqual({ rules: 3, ai: 1 });
    for (const bad of [null, '', 'x', 'null', '[]', '{"rules":-1,"ai":"2"}']) {
      expect(parseCounts(bad)).toEqual({ rules: 0, ai: 0 });
    }
  });
});
