// Email actions over sample data: reply or finish, the linked actions, and reminders.
// Scenario IDs (T09 and so on) are from docs/08-test-plan.md.
import { SampleDataService } from '@/data/sample/SampleDataService';
import { firstWeekBelowMinimum, forecastCash } from '@/domain/calc/cash';
import type { Role } from '@/domain/types';
import { createConfirmedAction } from './confirmation';
import { confirmedInput, recheckAction, reviewAction } from './runner';

const ALL = { entity: 'all', period: 'month' } as const;
const NOW = new Date(2026, 11, 23, 9, 30);
const service = () => new SampleDataService(undefined, () => NOW);

async function act(s: SampleDataService, role: Role, type: string, input: unknown) {
  const review = await reviewAction(s, { type, role, source: 'email', input });
  if (review.status === 'refused') return { status: 'refused' as const, reason: review.reason };
  const again = await recheckAction(s, review.request);
  if (again !== null) return { status: 'refused' as const, reason: again };
  return s.runAction(createConfirmedAction(review.request.type, confirmedInput(review)));
}

const reply = (emailId: string, text: string | null, linked = true) => ({
  emailId,
  reply: text,
  linked,
  type: null,
});

async function groupFirstWeekBelow(s: SampleDataService) {
  const forecast = forecastCash(await s.getCashForecast(ALL), await s.getPromisesToPay());
  return firstWeekBelowMinimum(forecast)?.weekStart ?? null;
}

describe('email replies', () => {
  it('T09: confirming the Gulf Star promise moves the first week below the minimum to 21 Feb', async () => {
    const s = service();
    expect(await groupFirstWeekBelow(s)).toBe('2027-02-07');
    expect(await act(s, 'fm', 'handleEmail', reply('fm-02', 'Thank you.'))).toEqual({
      status: 'done',
    });
    expect(await s.getPromisesToPay()).toEqual([
      { receiptId: 'RCPT-GULFSTAR', promisedDate: '2027-02-01', emailId: 'fm-02' },
    ]);
    expect(await groupFirstWeekBelow(s)).toBe('2027-02-21');
    expect(await s.getEmailOutcomes()).toEqual([
      { emailId: 'fm-02', result: 'replied', linkedActionDone: true },
    ]);
  });

  it('T10: after the Marina dispute is confirmed, a reminder to Marina is refused', async () => {
    const s = service();
    const reminder = { customer: 'Marina Contracting' };
    const before = await reviewAction(s, {
      type: 'sendReminder',
      role: 'fm',
      source: 'screen',
      input: reminder,
    });
    expect(before.status).toBe('ready');
    expect(await act(s, 'fm', 'handleEmail', reply('fm-01', 'We have opened a case.'))).toEqual({
      status: 'done',
    });
    expect(await s.getDisputeHolds()).toEqual([
      { customer: 'Marina Contracting', entity: 'AE', emailId: 'fm-01' },
    ]);
    expect(await act(s, 'fm', 'sendReminder', reminder)).toEqual({
      status: 'refused',
      reason: 'Reminders to Marina Contracting are paused because of an open dispute.',
    });
    // Other customers still get reminders.
    expect(await act(s, 'fm', 'sendReminder', { customer: 'Gulf Star Retail' })).toEqual({
      status: 'done',
    });
  });

  it('T11: the changed bank details email cannot be answered, only checked by phone', async () => {
    const s = service();
    expect(await act(s, 'ap', 'handleEmail', reply('ap-02', 'Noted, thank you.'))).toEqual({
      status: 'refused',
      reason: 'This email may be fraud. No reply can be sent from here.',
    });
    expect(await act(s, 'ap', 'handleEmail', reply('ap-02', null, false))).toEqual({
      status: 'refused',
      reason: 'Keep the verification task selected, so that this request is checked.',
    });
    expect(await act(s, 'ap', 'handleEmail', reply('ap-02', null))).toEqual({ status: 'done' });
    expect(await s.getFollowUpTasks()).toEqual([
      {
        id: 'TASK-1',
        title: 'Call Oasis Medical Supplies on the phone number in D365 to check this request',
        role: 'ap',
        dueDate: null,
        emailId: 'ap-02',
      },
    ]);
  });

  it('creates a task with the due date the email gives', async () => {
    const s = service();
    await act(s, 'cfo', 'handleEmail', reply('cfo-01', 'Thank you.'));
    expect((await s.getFollowUpTasks())[0]).toMatchObject({ dueDate: '2027-01-15', role: 'cfo' });
  });

  it('can finish without a reply and without the linked action', async () => {
    const s = service();
    expect(await act(s, 'fm', 'handleEmail', reply('fm-01', null, false))).toEqual({
      status: 'done',
    });
    expect(await s.getDisputeHolds()).toEqual([]);
    expect(await s.getEmailOutcomes()).toEqual([
      { emailId: 'fm-01', result: 'finished', linkedActionDone: false },
    ]);
  });

  it('warns when the linked action is off but a reply is sent', async () => {
    const s = service();
    const review = await reviewAction(s, {
      type: 'handleEmail',
      role: 'fm',
      source: 'email',
      input: reply('fm-01', 'Hello', false),
    });
    expect(review.status === 'ready' && review.summary.warning).toBe(
      'You switched off the D365 action. Check that your reply does not say it has been done.',
    );
  });

  it('shows the recipient, subject, text and linked action before sending', async () => {
    const review = await reviewAction(service(), {
      type: 'handleEmail',
      role: 'fm',
      source: 'email',
      input: reply('fm-01', 'Hello,\n\nWe are on it.'),
    });
    expect(review.status === 'ready' && review.summary.rows).toEqual([
      { label: 'To', value: 'accounts@marina.example' },
      { label: 'Subject', value: 'Re: Dispute on invoice CINV-5521' },
      { label: 'Text', value: 'Hello,\n\nWe are on it.' },
      {
        label: 'In D365',
        value: 'Open a dispute hold and pause reminders for Marina Contracting',
      },
    ]);
  });

  it('refuses an empty reply, a second reply and an email from another mailbox', async () => {
    const s = service();
    expect(await act(s, 'fm', 'handleEmail', reply('fm-03', '   '))).toMatchObject({
      reason: 'The reply is empty. Write something first, or finish without a reply.',
    });
    expect(await act(s, 'ap', 'handleEmail', reply('fm-03', 'Hello'))).toMatchObject({
      reason: 'This email is no longer in your mailbox.',
    });
    await act(s, 'fm', 'handleEmail', reply('fm-03', 'Hello'));
    expect(await act(s, 'fm', 'handleEmail', reply('fm-03', 'Hello'))).toMatchObject({
      reason: 'This email has already been dealt with.',
    });
  });

  it('refuses input that does not have the right shape', async () => {
    const s = service();
    for (const input of [
      null,
      { emailId: 'fm-01' },
      { emailId: 'fm-01', reply: 5, linked: true, type: null },
      { emailId: 'fm-01', reply: null, linked: 'yes', type: null },
      { emailId: 'fm-01', reply: null, linked: true, type: 'approve' },
    ]) {
      expect(await act(s, 'fm', 'handleEmail', input)).toMatchObject({ status: 'refused' });
    }
    expect(await s.getEmailOutcomes()).toEqual([]);
  });

  it('uses the type the user chose for the linked action', async () => {
    const s = service();
    // R. Khan's email is "Needs review"; the user says it is a statement to reconcile.
    await act(s, 'fm', 'handleEmail', { ...reply('fm-04', null), type: 'statement' });
    expect((await s.getFollowUpTasks())[0]?.title).toBe('Reconcile the statement from R. Khan');
  });

  it('keeps no email body in the activity log', async () => {
    const s = service();
    await act(s, 'fm', 'handleEmail', reply('fm-02', 'Private reply text'));
    const [entry] = await s.getActivity();
    expect(entry).toMatchObject({ actionType: 'handleEmail', target: 'fm-02', source: 'email' });
    expect(JSON.stringify(await s.getActivity())).not.toMatch(
      /Private reply text|transfer the full/,
    );
  });

  it('cannot be undone, because a sent email cannot be taken back', async () => {
    const s = service();
    await act(s, 'fm', 'handleEmail', reply('fm-02', 'Thank you.'));
    expect(s.sampleUndo.canUndo()).toBe(false);
  });
});

describe('payment reminders', () => {
  it('needs a customer on the overdue list with a contact address', async () => {
    const s = service();
    expect(await act(s, 'fm', 'sendReminder', { customer: 'Nobody Ltd' })).toMatchObject({
      reason: 'Nobody Ltd is not in the list of overdue customers.',
    });
    expect(await act(s, 'fm', 'sendReminder', { customer: 'Pearl Foods' })).toMatchObject({
      reason: 'D365 has no contact address for Pearl Foods, so no reminder can be sent.',
    });
    expect(await act(s, 'ap', 'sendReminder', { customer: 'Gulf Star Retail' })).toMatchObject({
      status: 'refused',
    });
  });
});
