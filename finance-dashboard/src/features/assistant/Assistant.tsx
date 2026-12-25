import { getLanguage, type Language } from '@/i18n/language';
import { Button, Textarea } from '@fluentui/react-components';
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { AiClientContext } from '@/ai/AiClient';
import { useActions, type ReadyReview } from '@/app/actionsContext';
import { useDataService } from '@/app/dataServiceContext';
import { useDrawerOpener } from '@/components/drawerFocus';
import {
  checkAnswer,
  closest,
  factsFor,
  interpret,
  suggestedFor,
  type ProposedAction,
  type ViewChange,
} from '@/domain/rules/assistant';
import type { EntityFilter, Period, Role } from '@/domain/types';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { mailRows } from '@/features/emails/mailbox';
import { t } from '@/i18n';
import { askAi } from './askAi';
import { ChangeCard } from './ChangeCard';
import { useAnswerCounts } from './countsContext';
import { loadAssistantData, type AssistantView, type Loaded } from './load';
import { OpenedRecord, type Opened } from './OpenedRecord';
import './assistant.css';

export const QUESTION_MAX = 1000;

interface Props {
  readonly view: AssistantView;
  readonly onRoleChange: (role: Role) => void;
  readonly onEntityChange: (entity: EntityFilter) => void;
  readonly onPeriodChange: (period: Period) => void;
}

/** Each entry stays in the language it was written in, and is shown while that is in use. */
type Entry = { readonly language: Language } & NewEntry;

type NewEntry =
  | { readonly kind: 'user'; readonly text: string }
  | {
      readonly kind: 'answer';
      readonly text: string;
      /** Who answered. Null when nobody did, as when there are only suggestions. */
      readonly by: 'rules' | 'ai' | null;
      readonly suggestions: readonly string[];
    }
  | { readonly kind: 'change'; readonly review: ReadyReview };

/**
 * The assistant. Rules answer first; AI is asked only when no rule understands the message, AI is
 * switched on and a client is connected. A change is shown with ActionReview, the same summary,
 * check and confirmation as everywhere else.
 */
export function Assistant({ view, onRoleChange, onEntityChange, onPeriodChange }: Props) {
  const service = useDataService();
  const actions = useActions();
  const appearance = useAppearance();
  const { counts, add } = useAnswerCounts();
  const ai = useContext(AiClientContext);
  const opener = useDrawerOpener();
  const title = useId();

  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState<AbortController | null>(null);
  const [opened, setOpened] = useState<Opened | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Opening starts in the message box; closing goes back to the button that opened it.
  useEffect(() => {
    if (open) box.current?.focus();
    else if (wasOpen.current) launcher.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [entries, busy]);

  const tell = (...added: readonly NewEntry[]) => {
    const language = getLanguage();
    setEntries((now) => [...now, ...added.map((e) => ({ ...e, language }))]);
  };

  const show = (change: ViewChange, { data, mailbox }: Loaded) => {
    switch (change.kind) {
      case 'role':
        onRoleChange(change.role);
        return;
      case 'entity':
        onEntityChange(change.entity);
        return;
      case 'period':
        onPeriodChange(change.period);
        return;
      case 'mode':
        appearance.setMode(change.mode);
        return;
      case 'item': {
        const approval = data.approvals.find((a) => a.id === change.id);
        if (approval) setOpened({ kind: 'item', approval });
        return;
      }
      case 'invoice': {
        const invoice = data.heldInvoices.find((h) => h.id === change.id);
        if (invoice) setOpened({ kind: 'invoice', invoice });
        return;
      }
      case 'email': {
        const row = mailRows(mailbox, () => undefined).find(
          (r) => r.analysis.email.id === change.id,
        );
        if (row) setOpened({ kind: 'email', row, mailbox });
        return;
      }
      case 'report':
      case 'deck':
        setOpened(change);
    }
  };

  /** Shows an answer. Each proposed change is checked first: a refusal is shown as text. */
  const answer = async (
    found: {
      readonly text: string;
      readonly views: readonly ViewChange[];
      readonly actions: readonly ProposedAction[];
    },
    by: 'rules' | 'ai',
    loaded: Loaded,
    stopped: AbortSignal,
  ) => {
    const reviews = [];
    for (const a of found.actions) {
      reviews.push(await actions.review(a.type, a.input, 'assistant'));
    }
    if (stopped.aborted) return;
    const ready = reviews.filter((r) => r.status === 'ready');
    const refused = reviews.flatMap((r) => (r.status === 'refused' ? [r.reason] : []));
    // With every change refused, "please check this" would be wrong: the reasons are the answer.
    const text = reviews.length > 0 && ready.length === 0 ? '' : found.text;
    add(by);
    tell(
      {
        kind: 'answer',
        text: [text, ...refused].filter((x) => x !== '').join('\n'),
        by,
        suggestions: [],
      },
      ...ready.map((review): NewEntry => ({ kind: 'change', review })),
    );
    for (const v of found.views) show(v, loaded);
  };

  const suggest = (question: string, reason: string, loaded: Loaded) => {
    tell({
      kind: 'answer',
      text: reason,
      by: null,
      suggestions: closest(question, loaded.data),
    });
  };

  const respond = async (question: string, stop: AbortSignal) => {
    let loaded: Loaded;
    try {
      loaded = await loadAssistantData(service, view);
    } catch {
      tell({ kind: 'answer', text: t('assistant.noData'), by: null, suggestions: [] });
      return;
    }
    if (stop.aborted) return;
    const rule = interpret(question, loaded.data);
    if (rule) {
      await answer(rule, 'rules', loaded, stop);
      return;
    }
    if (!view.settings.aiEnabled) {
      suggest(question, t('assistant.noMatch'), loaded);
      return;
    }
    if (ai === null) {
      suggest(question, t('assistant.ai.unavailable'), loaded);
      return;
    }
    const facts = factsFor(question, loaded.data);
    const reply = await askAi(ai, { question, role: view.role, facts }, stop);
    if (reply.status === 'stopped') return;
    if (reply.status !== 'ok') {
      suggest(question, t(`assistant.ai.${reply.status}`), loaded);
      return;
    }
    const checked = checkAnswer(reply.text, question, facts, loaded.data);
    if (checked.ok) await answer(checked, 'ai', loaded, stop);
    else suggest(question, checked.reason, loaded);
  };

  const send = (typed: string) => {
    const question = typed.trim();
    if (question === '' || busy) return;
    const stop = new AbortController();
    setBusy(stop);
    tell({ kind: 'user', text: question });
    void respond(question, stop.signal)
      .catch(() => {
        tell({ kind: 'answer', text: t('assistant.noData'), by: null, suggestions: [] });
      })
      .finally(() => {
        // Stop has already made way for the next message.
        setBusy((now) => (now === stop ? null : now));
      });
  };

  const stop = () => {
    busy?.abort();
    setBusy(null);
    tell({ kind: 'answer', text: t('assistant.ai.stopped'), by: null, suggestions: [] });
    box.current?.focus();
  };

  const submit = () => {
    if (busy) return;
    send(message);
    setMessage('');
  };

  const chips = (phrases: readonly string[]) => (
    <ul className="fd-chat__chips" aria-label={t('assistant.suggestions')}>
      {phrases.map((p) => (
        <li key={p}>
          <button
            type="button"
            {...opener}
            className="fd-chat__chip fd-touch"
            onClick={() => {
              send(p);
            }}
          >
            {p}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <Button
        ref={(el: HTMLButtonElement | null) => {
          launcher.current = el;
        }}
        appearance="primary"
        shape="circular"
        className="fd-chat-launcher"
        aria-expanded={open}
        hidden={open}
        onClick={() => {
          setOpen(true);
        }}
      >
        {t('assistant.name')}
      </Button>
      {/* Stays in the page while closed, so a change that waits for confirmation is kept. */}
      <section
        role="dialog"
        aria-labelledby={title}
        className="fd-chat"
        hidden={!open}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
      >
        <header className="fd-chat__header">
          <div>
            <h2 id={title} className="fd-chat__title">
              {t('assistant.name')}
            </h2>
            <p className="fd-sub">{t('assistant.subtitle')}</p>
          </div>
          <Button
            appearance="subtle"
            className="fd-touch"
            onClick={() => {
              setOpen(false);
            }}
          >
            {t('common.close')}
          </Button>
        </header>
        <div
          ref={log}
          role="log"
          aria-live="polite"
          aria-label={t('assistant.log')}
          tabIndex={0}
          className="fd-chat__log"
        >
          <p className="fd-chat__message">{t('assistant.greeting')}</p>
          {chips(suggestedFor(view.role))}
          {entries.map((e, i) => (
            // Entries are only ever added at the end, so the position is a stable key.
            <div key={i} className="fd-chat__entry" hidden={e.language !== appearance.language}>
              <EntryView
                entry={e}
                chips={chips}
                onEnd={() => {
                  box.current?.focus();
                }}
              />
            </div>
          ))}
          {busy && <p className="fd-chat__message">{t('assistant.working')}</p>}
        </div>
        <form
          className="fd-chat__form"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <Textarea
            {...opener}
            ref={(el: HTMLTextAreaElement | null) => {
              box.current = el;
            }}
            className="fd-chat__box"
            aria-label={t('assistant.message')}
            placeholder={t('assistant.placeholder')}
            maxLength={QUESTION_MAX}
            rows={2}
            value={message}
            onChange={(_, data) => {
              setMessage(data.value);
            }}
            onKeyDown={(e) => {
              // Enter sends, Shift and Enter starts a new line. Enter that ends a word in an
              // input method, as in some languages, does neither.
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              submit();
            }}
          />
          {busy ? (
            <Button className="fd-touch" onClick={stop}>
              {t('assistant.stop')}
            </Button>
          ) : (
            <Button type="submit" appearance="primary" className="fd-touch">
              {t('assistant.send')}
            </Button>
          )}
        </form>
        <p className="fd-sub fd-chat__counts">
          {t('assistant.counts', { rules: String(counts.rules), ai: String(counts.ai) })}
        </p>
      </section>
      <OpenedRecord
        opened={opened}
        view={view}
        onClose={() => {
          setOpened(null);
        }}
      />
    </>
  );
}

function EntryView({
  entry,
  chips,
  onEnd,
}: {
  readonly entry: Entry;
  readonly chips: (phrases: readonly string[]) => React.ReactNode;
  readonly onEnd: () => void;
}) {
  if (entry.kind === 'change')
    return <ChangeCard language={entry.language} review={entry.review} onEnd={onEnd} />;
  const mine = entry.kind === 'user';
  return (
    <>
      {/* Text only, whoever wrote it: never read as HTML. */}
      <div className={mine ? 'fd-chat__message fd-chat__message--mine' : 'fd-chat__message'}>
        <span className="fd-visually-hidden">{t(mine ? 'assistant.you' : 'assistant.it')} </span>
        <span dir="auto" className="fd-chat__text">
          {entry.text}
        </span>
        {!mine && entry.by !== null && (
          <small className="fd-chat__by">
            {t(entry.by === 'ai' ? 'assistant.byAi' : 'assistant.byRules')}
          </small>
        )}
      </div>
      {!mine && entry.suggestions.length > 0 && chips(entry.suggestions)}
    </>
  );
}
