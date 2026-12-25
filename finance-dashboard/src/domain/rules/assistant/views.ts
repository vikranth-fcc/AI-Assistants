// Commands that change what the page shows. They change no data, so they run at once.
import { inLanguage } from '@/i18n/language';
import type { Audience } from '@/domain/rules/presentations';
import { REPORT_IDS, type ReportId, type Role } from '@/domain/types';
import { t } from '@/i18n';
import { entityName, periodName } from '@/screens/screenProps';
import { approvalRow, heldRow } from './answers';
import { entityIn, monthWord, namedIn, type Message } from './language';
import {
  say,
  type Answer,
  type AssistantData,
  type Command,
  type EmailSummary,
  type ViewChange,
} from './types';

const show = (text: string, ...views: readonly ViewChange[]): Answer => ({
  text,
  views,
  actions: [],
});

/* ---------- Role, entity and period ---------- */

const ROLE_WORDS: readonly (readonly [Role, RegExp])[] = [
  ['fm', /\b(finance manager|fm)\b/],
  ['ap', /\b(accounts payable( manager)?|ap( manager)?)\b/],
  ['cfo', /\b(cfo|chief financial officer)\b/],
];
const YEAR = /\b(ytd|year to date|this year|whole year)\b/;
const ENTITY =
  /\b(all (legal )?(entities|companies|countries)|(the )?whole group|kuwait|saudi arabia|saudi|ksa|uae|united arab emirates|emirates|qatar)\b/;
/** Words that say nothing more once the role, entity and period are taken out. */
const FILLER =
  /\b(switch|change|go|show|open|view|use|filter|select|set|only|just|me|my|to|the|for|on|by|as|in|and|of|back|now|a|legal|entity|entities|period|role|screen|page|dashboard|figures|numbers|data|month|this)\b/g;

function setView(m: Message, d: AssistantData): Answer | null {
  const month = new RegExp(
    `\\b(this month|month|monthly|${monthWord(d.settings.reportingMonth)})\\b`,
  );
  const said = m.command.replace(/[,.]/g, ' ').replace(/year-to-date/g, 'year to date');
  const role = ROLE_WORDS.find(([, p]) => p.test(said));
  const entity = entityIn(said);
  const period = YEAR.test(said) ? 'ytd' : month.test(said) ? 'month' : null;
  if (role === undefined && entity === null && period === null) return null;
  // Anything left over means the message asks for more than a change of view.
  const left = [role?.[1], ENTITY, YEAR, month]
    .reduce<string>((text, p) => (p === undefined ? text : text.replace(p, ' ')), said)
    .replace(FILLER, ' ')
    .trim();
  if (left !== '') return null;

  const text: string[] = [];
  const views: ViewChange[] = [];
  if (role) {
    const name = t(`roles.${role[0]}`);
    if (d.roles.includes(role[0])) {
      views.push({ kind: 'role', role: role[0] });
      text.push(t('assistant.view.role', { role: name }));
    } else text.push(t('assistant.view.noRole', { role: name }));
  }
  if (entity !== null) {
    if (entity === 'all' || d.entities.some((e) => e.code === entity)) {
      views.push({ kind: 'entity', entity });
      const name = entity === 'all' ? t('shell.allEntities') : entityName(d.entities, entity);
      text.push(t('assistant.view.entity', { entity: name }));
    } else text.push(t('assistant.view.noEntity'));
  }
  if (period !== null) {
    views.push({ kind: 'period', period });
    text.push(
      t('assistant.view.period', { period: periodName(period, d.settings.reportingMonth) }),
    );
  }
  return show(text.join('\n'), ...views);
}

/* ---------- Reports ---------- */

const plain = (text: string): string =>
  text
    .toLowerCase()
    .replace(/\bversus\b/g, 'vs')
    .replace(/\baging\b/g, 'ageing');

/** Other names people use for a report. */
const REPORT_ALIASES: readonly (readonly [RegExp, ReportId])[] = [
  [/\b(p&l|p and l|p & l|profit and loss)\b/, 'incomeStatement'],
  [/\baged (payables|creditors)\b/, 'vendorAgeing'],
  [/\baged (receivables|debtors)\b/, 'customerAgeing'],
  [/\btb\b/, 'trialBalance'],
  [/\bbudget (v|against) actual\b/, 'budgetVsActual'],
  [/\bmanagement pack\b/, 'managementPack'],
];

/** Messages are read in English, whatever the screen shows. */
const englishName = (id: ReportId): string => inLanguage('en', () => t(`reports.names.${id}`));

/** The report the message names. The longest name wins, so "cash flow forecast" is not cut short. */
export function reportIn(m: Message): ReportId | null {
  const said = plain(m.text);
  const [named] = REPORT_IDS.filter((id) => said.includes(plain(englishName(id)))).sort(
    (a, b) => englishName(b).length - englishName(a).length,
  );
  return named ?? REPORT_ALIASES.find(([p]) => p.test(said))?.[1] ?? null;
}

const listReports = (d: AssistantData): string =>
  [t('assistant.view.reports'), ...d.reports.map((id) => t(`reports.names.${id}`))].join('\n');

function openReport(m: Message, d: AssistantData): Answer | null {
  const id = reportIn(m);
  if (id === null) return /\breports?\b/.test(m.command) ? say(listReports(d)) : null;
  if (!d.reports.includes(id)) return say(listReports(d));
  return show(t('assistant.view.report', { report: t(`reports.names.${id}`) }), {
    kind: 'report',
    id,
  });
}

/* ---------- Presentations ---------- */

function createDeck(m: Message, d: AssistantData): Answer {
  if (!d.roles.includes('cfo')) return say(t('assistant.view.deckRole'));
  const audience: Audience = /\b(bank|lender|lenders)\b/.test(m.command)
    ? 'lender'
    : /\b(month|monthly|management)\b/.test(m.command)
      ? 'month'
      : /\b(blank|empty)\b/.test(m.command)
        ? 'blank'
        : 'board';
  const opened = t('assistant.view.deck', { audience: t(`deck.audiences.${audience}`) });
  const deck: ViewChange = { kind: 'deck', audience };
  return d.role === 'cfo'
    ? show(opened, deck)
    : show(
        `${t('assistant.view.role', { role: t('roles.cfo') })}\n${opened}`,
        { kind: 'role', role: 'cfo' },
        deck,
      );
}

/* ---------- Emails ---------- */

const listEmails = (emails: readonly EmailSummary[]): string =>
  emails
    .map((e) => t('assistant.emails.row', { from: e.fromName ?? e.from, subject: e.subject }))
    .join('\n');

/** The email the message means: by its subject, a document number in the subject, or the sender. */
function emailsIn(m: Message, d: AssistantData): EmailSummary[] {
  const bySubject = d.emails.filter((e) => m.lower.includes(e.subject.toLowerCase()));
  if (bySubject.length > 0) return bySubject;
  const byNumber = d.emails.filter((e) => m.ids.some((id) => e.subject.includes(id)));
  if (byNumber.length > 0) return byNumber;
  const byName = namedIn(d.emails, (e) => e.fromName ?? '', m.lower);
  // "From the bank": the first part of the sender's domain.
  return byName.length > 0
    ? byName
    : namedIn(d.emails, (e) => e.from.split('@')[1]?.split('.')[0] ?? '', m.lower);
}

function openEmail(m: Message, d: AssistantData): Answer | null {
  // "Email the report to the CEO" asks to send something new, which the assistant cannot do.
  if (/^e?mail\b.+\bto\b/.test(m.command)) return null;
  const found = emailsIn(m, d);
  const [email] = found;
  if (email && found.length === 1) {
    return show(
      t(email.canReply ? 'assistant.view.email' : 'assistant.view.emailFraud', {
        subject: email.subject,
      }),
      { kind: 'email', id: email.id },
    );
  }
  if (found.length > 1) return say(`${t('assistant.emails.which')}\n${listEmails(found)}`);
  if (d.emails.length === 0) return say(t('assistant.emails.none'));
  return say(`${t('assistant.emails.list')}\n${listEmails(d.emails)}`);
}

/* ---------- Items and invoices ---------- */

const opened = (id: string, kind: 'item' | 'invoice'): Answer =>
  show(t('assistant.view.item', { id }), { kind, id });

function openItem(m: Message, d: AssistantData): Answer | null {
  if (m.ids.length > 1) return null;
  // "Show invoices on hold for Najd" asks for a list.
  if (/\b(on hold|blocked|waiting|due|overdue)\b/.test(m.command)) return null;
  const [id] = m.ids;
  if (id !== undefined) {
    if (d.approvals.some((a) => a.id === id)) return opened(id, 'item');
    if (d.heldInvoices.some((h) => h.id === id)) return opened(id, 'invoice');
    return say(t('assistant.notFound', { id }));
  }
  const order = /\b(order|po)\b/.test(m.command);
  const invoice = /\binvoice\b/.test(m.command);
  const approvals = namedIn(
    d.approvals.filter((a) =>
      order ? a.type === 'purchaseOrder' : !invoice || a.type === 'vendorInvoice',
    ),
    (a) => a.party,
    m.lower,
  );
  const held = order ? [] : namedIn(d.heldInvoices, (h) => h.vendor, m.lower);
  if (approvals.length + held.length > 1) {
    return say(
      [t('assistant.whichItem'), ...approvals.map(approvalRow), ...held.map(heldRow)].join('\n'),
    );
  }
  if (approvals[0]) return opened(approvals[0].id, 'item');
  return held[0] ? opened(held[0].id, 'invoice') : null;
}

export const VIEW_COMMANDS: readonly Command[] = [
  {
    id: 'setMode',
    kind: 'view',
    patterns: [
      /^(switch|turn|use|go|set|change|enable|make|show|activate)\b.*\b(dark|light)\b/,
      /^(dark|light)( (mode|theme))?$/,
    ],
    examples: ['Switch to dark mode', 'Light mode please'],
    handle: (m) =>
      /\bdark\b/.test(m.command)
        ? show(t('assistant.view.dark'), { kind: 'mode', mode: 'dark' })
        : show(t('assistant.view.light'), { kind: 'mode', mode: 'light' }),
  },
  {
    id: 'setView',
    kind: 'view',
    patterns: [/./],
    examples: [
      'Show UAE',
      'Switch to the CFO view',
      'Show all entities',
      'Show year to date',
      'Show Saudi Arabia, year to date',
    ],
    handle: setView,
  },
  {
    id: 'createDeck',
    kind: 'view',
    patterns: [
      /^(create|make|build|prepare|generate|open|start|draft|i need|do)\b.*\b(presentation|presentations|deck|ppt|pptx|powerpoint|slides?)\b/,
    ],
    examples: ['Create a board presentation', 'Prepare slides for the bank'],
    exampleRole: 'cfo',
    handle: createDeck,
  },
  {
    id: 'openEmail',
    kind: 'view',
    patterns: [/\b(reply|respond|emails?|mail|inbox)\b/, /^(draft|answer)\b/],
    examples: [
      'Draft a reply to Marina',
      'Open the email from the bank',
      'Which emails need action?',
    ],
    exampleRole: 'fm',
    handle: openEmail,
  },
  {
    id: 'openReport',
    kind: 'view',
    patterns: [
      /^(open|show|run|view|display|print|see|get|give me|i need)\b/,
      /^(what|which|list)\b.*\breports\b/,
    ],
    examples: [
      'Open Payments due',
      'Show the trial balance',
      'Run the vendor aging report',
      'Open the P&L',
      'Which reports can I open?',
    ],
    handle: openReport,
  },
  {
    id: 'openItem',
    kind: 'view',
    patterns: [
      /^(open|show|view|see|display)\b.*\b(orders?|pos?|invoices?|items?|approvals?|journals?|note|proposal|revision)\b/,
      /^(open|show|view|see|display)\b.*\b[a-z]{2,4}[ -]?\d{3,6}\b/,
      /^[a-z]{2,4}[ -]?\d{3,6}$/,
    ],
    examples: ['Open PO-7731', 'Show PV-20888', 'PINV-10482', 'Open the Najd purchase order'],
    handle: openItem,
  },
];
