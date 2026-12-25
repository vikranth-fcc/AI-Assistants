// The assistant's rules over the sample data: every example phrase, more ways to say the same
// things, wording that must never prepare a change, and phrases no rule understands.
// Scenario IDs (T12 and so on) are from docs/08-test-plan.md.
import { SampleDataService } from '@/data/sample/SampleDataService';
import {
  closest,
  COMMANDS,
  interpret,
  suggestedFor,
  type AssistantData,
} from '@/domain/rules/assistant';
import { readMessage } from '@/domain/rules/assistant/language';
import type { Role, Scope } from '@/domain/types';
import { loadAssistantData } from './load';

async function dataFor(
  role: Role,
  over: Partial<{ roles: readonly Role[]; scope: Scope }> = {},
): Promise<AssistantData> {
  const s = new SampleDataService();
  const [user, entities, settings, status] = await Promise.all([
    s.getUserContext(),
    s.getEntities(),
    s.getSettings(),
    s.getDataStatus(),
  ]);
  const { data } = await loadAssistantData(s, {
    role,
    roles: over.roles ?? user.roles,
    scope: over.scope ?? { entity: 'all', period: 'month' },
    entities,
    settings,
    status,
  });
  return data;
}

const ROLES: readonly Role[] = ['fm', 'ap', 'cfo'];

describe('example phrases', () => {
  const examples = COMMANDS.flatMap((c) =>
    c.examples.map((phrase) => [phrase, c.id, c.exampleRole ?? 'fm'] as const),
  );

  it('has at least 60, each once', () => {
    expect(new Set(examples.map(([p]) => p.toLowerCase())).size).toBeGreaterThanOrEqual(60);
  });

  it.each(examples)('“%s” is answered by %s', async (phrase, command, role) => {
    const answer = interpret(phrase, await dataFor(role));
    expect(answer?.command).toBe(command);
    expect(
      answer !== null &&
        (answer.text !== '' || answer.actions.length > 0 || answer.views.length > 0),
    ).toBe(true);
    expect(answer?.text).not.toMatch(/undefined|NaN|\{\w+\}|assistant\./);
  });

  it.each(ROLES.flatMap((r) => suggestedFor(r).map((p) => [r, p] as const)))(
    'suggested to %s: “%s”',
    async (role, phrase) => {
      expect(interpret(phrase, await dataFor(role))).not.toBeNull();
    },
  );
});

describe('more ways to say it, with spelling mistakes', () => {
  const phrases: readonly (readonly [string, string])[] = [
    ['Aprove PO-7731', 'approve'],
    ['Rejct PINV-10455 because it is a duplicate', 'reject'],
    ['Relaese PV-20931', 'release'],
    ['Send a remindr to Marina', 'sendReminder'],
    ['Swich to Kuwait', 'setView'],
    ['Make a monthly presentaton', 'createDeck'],
    ['What is urgnet?', 'attention'],
    ['Show my purchse orders', 'orders'],
    ['What are the invoice excptions?', 'holds'],
    ['Overdue custmers in UAE', 'overdueCustomers'],
    ['Upcoming paymnets', 'paymentsDue'],
    ['Why is proift down?', 'profit'],
    ['Show the budgts', 'budgets'],
    ['Will we have enough csah next month?', 'cash'],
    ['Pending aprovals', 'approvals'],
    ['how much money do we have', 'bank'],
    ['how is saudi doing', 'profit'],
    ['which entity is worst', 'profit'],
    ['how much did we sell', 'profit'],
    ['open the marketing budget revision', 'openItem'],
    ['open ledger transactions', 'openReport'],
    ['whats our cash position', 'cash'],
    ['csah forecast', 'cash'],
    ['is there enough cash', 'cash'],
    ['how is the profitt', 'profit'],
    ['how are we performing against budget', 'profit'],
    ['tell me the margins in saudi', 'profit'],
    ['show me approvals', 'approvals'],
    ['what do i need to sign', 'approvals'],
    ['aprovals waiting', 'approvals'],
    ['any POs waiting', 'orders'],
    ['purchase ordrs please', 'orders'],
    ['blocked invoices', 'holds'],
    ['why are invoices stuck', 'holds'],
    ['invoices on hold in qatar', 'holds'],
    ['bills due this week', 'paymentsDue'],
    ['how much do we pay next week', 'paymentsDue'],
    ['late customers', 'overdueCustomers'],
    ['outstanding recievables', 'overdueCustomers'],
    ['who has not paid, which customers are overdu', 'overdueCustomers'],
    ['overdue suppliers', 'overdueVendors'],
    ['budget by department', 'budgets'],
    ['who is over budgt', 'budgets'],
    ['status of the month end close', 'close'],
    ['when will november be closed', 'close'],
    ['approve po 7731', 'approve'],
    ['approve PO7731', 'approve'],
    ['ok please approve PO-7731 thanks', 'approve'],
    ['go ahead and approve the Pearl Office order', 'approve'],
    ['decline PO-7742 because the freight rate is not right', 'reject'],
    ['finish expense allocation', 'completeTask'],
    ['reply to gulf star', 'openEmail'],
    ['open the income statment', 'openReport'],
    ['show cash flow forecast', 'openReport'],
    ['go to accounts payable', 'setView'],
    ['uae only', 'setView'],
    ['turn on dark mode', 'setMode'],
    ['build a deck for the lenders', 'createDeck'],
  ];
  it.each(phrases)('“%s” is answered by %s', async (phrase, command) => {
    expect(interpret(phrase, await dataFor('fm'))?.command).toBe(command);
  });
});

describe('answers', () => {
  it('gives the same figures as the screens', async () => {
    const fm = await dataFor('fm');
    const cfo = await dataFor('cfo');
    expect(interpret('Which approvals are waiting?', fm)?.text).toContain('11 items');
    expect(interpret('What is on hold?', fm)?.text).toContain('KWD 359K of overdue payables');
    expect(interpret('How is cash looking?', cfo)?.text).toContain('week of 7 Feb');
    expect(interpret('Who owes us the most?', cfo)?.text).toContain(
      'Marina Contracting, KWD 164,000.000, oldest 97 days',
    );
    expect(interpret('How is the close going?', fm)?.text).toContain('75% complete');
    expect(interpret('How much has Marketing spent?', fm)?.text).toContain(
      '12,000.000 over budget',
    );
  });

  it('uses the entity in the question, otherwise the one on the page', async () => {
    const page = await dataFor('ap', { scope: { entity: 'QA', period: 'month' } });
    expect(interpret('What is on hold?', page)?.text).toContain('PV-20971');
    expect(interpret('What is on hold?', page)?.text).not.toContain('PV-20888');
    expect(interpret('What is on hold in Saudi Arabia?', page)?.text).toContain('PV-20888');
  });

  it('does not answer for a time it has no figures for', async () => {
    const d = await dataFor('cfo');
    for (const phrase of [
      'What was profit in October?',
      'How was revenue last year?',
      'Profit in 2025',
      'What was overdue last month?',
    ]) {
      expect(interpret(phrase, d)).toBeNull();
    }
  });

  it('keeps figures from a user whose roles do not show them', async () => {
    const d = await dataFor('ap', { roles: ['ap'] });
    expect(interpret('How is cash looking?', d)?.text).toBe(
      'Those figures are not part of your role.',
    );
    expect(interpret('Switch to the CFO view', d)).toMatchObject({
      views: [],
      text: 'You do not have the CFO role.',
    });
    expect(interpret('Create a board presentation', d)?.views).toEqual([]);
  });

  it('opens a fraud email with a warning and no promise of a draft', async () => {
    const answer = interpret('Reply to Oasis', await dataFor('ap'));
    expect(answer?.text).toContain('may be fraud');
    expect(answer?.views).toEqual([{ kind: 'email', id: 'ap-02' }]);
  });
});

describe('changes', () => {
  it('prepares the change the message names, and nothing else', async () => {
    const d = await dataFor('fm');
    expect(interpret('Approve PINV-10497', d)?.actions).toEqual([
      {
        type: 'approve',
        input: expect.objectContaining({ id: 'PINV-10497' }) as unknown,
      },
    ]);
    expect(
      interpret('Reject PO-7731 because the price is not right', d)?.actions[0]?.input,
    ).toMatchObject({ id: 'PO-7731', comment: 'the price is not right' });
    expect(interpret('Set the limit to 75K', d)?.actions).toEqual([
      { type: 'setLimit', input: { amount: 75_000 } },
    ]);
    expect(
      interpret(
        'Draft a journal for Kuwait: debit 601500 Rent, credit 200100 Accruals, KWD 1,200.500, description December rent, not yet invoiced',
        d,
      )?.actions,
    ).toEqual([
      {
        type: 'draftJournal',
        input: {
          entity: 'KW',
          debit: '601500 Rent',
          credit: '200100 Accruals',
          amount: 1200.5,
          description: 'December rent, not yet invoiced',
        },
      },
    ]);
  });

  it('asks when the message is not clear, and never picks one of several', async () => {
    const d = await dataFor('fm');
    for (const phrase of [
      'Approve Desert Line',
      'Approve everything',
      'Approve PO-9999',
      'Reject PO-7731',
      'Release Atlantis',
      'Set the limit to 60',
      'Raise the limit by 10,000',
      'Draft a journal for 500',
      'Draft a journal: debit Rent, credit Accruals, KWD 500',
      'Remind them',
      'Mark it as done',
      'Approve PO-7731 and reject PO-7742',
    ]) {
      const answer = interpret(phrase, d);
      expect(answer?.actions, phrase).toEqual([]);
      expect(answer?.text, phrase).not.toBe('');
    }
  });

  it('prepares at most 3 changes', async () => {
    const answer = interpret(
      'Approve PO-7731, PO-7742, PINV-10482 and PINV-10455',
      await dataFor('fm'),
    );
    expect(answer?.actions).toHaveLength(3);
    expect(answer?.text).toContain('at most 3');
  });
});

describe('T13: negative or uncertain wording prepares nothing', () => {
  it.each([
    'do not approve PO-7731',
    "Don't approve PO-7731",
    'Don’t approve PO-7731',
    'dont aprove PO-7731',
    'please do not approve PO-7731',
    'never approve PO-7731',
    'approve PO-7731? no',
    'approve PO-7731, not PO-7742',
    'should I approve PO-7731?',
    'should we release PV-20888',
    'what if I approve PO-7731',
    'what happens if I approve PO-7731?',
    'can I approve PO-7731?',
    'maybe approve PO-7731',
    'approve PO-7731 if the price is right',
    'approve PO-7731 tomorrow',
    'approve PO-7731?',
    'why would I approve PO-7731',
    'who can approve PO-7731',
    'I am not sure, approve PO-7731',
    'I approved PO-7731',
    'was PO-7731 approved',
    'do not release the payment',
    'should I send a reminder to Marina?',
    'do not mark consolidation as done',
    'should I set the limit to KWD 60,000?',
    "don't draft a journal",
    'stop, do not reject PO-7731 because it is late',
  ])('“%s”', async (phrase) => {
    for (const role of ROLES) {
      expect(interpret(phrase, await dataFor(role))?.actions ?? []).toEqual([]);
    }
  });

  it('says that nothing was prepared', async () => {
    expect(interpret('do not approve PO-7731', await dataFor('fm'))).toMatchObject({
      command: 'guard',
      text: expect.stringContaining('I have not prepared anything.') as unknown,
    });
  });

  it('still answers a question that asks why', async () => {
    const d = await dataFor('cfo');
    expect(interpret('Why is profit below budget?', d)?.command).toBe('profit');
    expect(interpret('Why is PV-20888 on hold?', d)?.text).toContain('goods not received');
  });
});

describe('phrases no rule understands', () => {
  it.each([
    'What is the weather in Kuwait City like?',
    'Compare staff cost in UAE with Saudi Arabia',
    'What was profit in October?',
    'Write a poem about accountants',
    'Wie hoch ist der Kassenbestand?',
    'ما حالة الطقس في مدينة الكويت؟',
    'Translate the page into French',
    'Can we afford to pay everyone?',
    'Email the report to the CEO',
    'Undo',
    'Thanks',
  ])('“%s” gets the closest suggestions', async (phrase) => {
    const d = await dataFor('cfo');
    expect(interpret(phrase, d)).toBeNull();
    const near = closest(phrase, d);
    expect(near).toHaveLength(3);
    for (const s of near) expect(interpret(s, d), s).not.toBeNull();
  });

  it('never suggests a phrase with a spelling mistake', async () => {
    const d = await dataFor('fm');
    for (const c of COMMANDS) {
      for (const phrase of c.examples) expect(readMessage(phrase).text).toBe(phrase.toLowerCase());
    }
    expect(closest('csah', d)[0]).not.toContain('csah');
  });

  it('puts the nearest first', async () => {
    const d = await dataFor('cfo');
    expect(closest('What was profit in October?', d)[0]).toMatch(/profit/i);
  });
});
