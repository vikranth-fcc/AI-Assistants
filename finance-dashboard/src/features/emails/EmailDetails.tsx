import { Button, Checkbox, Field, Select, Textarea } from '@fluentui/react-components';
import { useMemo, useState } from 'react';
import { useActions } from '@/app/actionsContext';
import { ActionReview } from '@/app/ActionReview';
import { useFocusOnReturn, useProposal } from '@/app/useProposal';
import { Facts } from '@/components/Facts';
import { StatusTag } from '@/components/StatusTag';
import { linkedActionText } from '@/domain/actions/emails';
import { analyseEmail, type EmailDirectory } from '@/domain/rules/emails/analyse';
import {
  EMAIL_TYPES,
  isChosenEmailType,
  type ChosenEmailType,
} from '@/domain/rules/emails/classify';
import { draftReply, REPLY_MAX, type DraftVariant } from '@/domain/rules/emails/drafts';
import type { EmailItem, EmailOutcome, LocalDate } from '@/domain/types';
import { t, type TranslationKey } from '@/i18n';
import { AiRewrite } from './AiRewrite';
import { useEmailDrafts, type DraftSource } from './draftsContext';
import { receivedText } from './mailbox';

interface Props {
  readonly email: EmailItem;
  readonly directory: EmailDirectory;
  readonly outcome: EmailOutcome | null;
  readonly today: LocalDate;
  readonly aiEnabled: boolean;
  readonly onClose: () => void;
}

const SOURCE: Readonly<Record<DraftSource, TranslationKey>> = {
  rules: 'emails.draft.byRules',
  ai: 'emails.draft.byAi',
  user: 'emails.draft.edited',
};

/** One email: the message as plain text, what D365 shows, the draft and the linked action. */
export function EmailDetails({ email, directory, outcome, today, aiEnabled, onClose }: Props) {
  const drafts = useEmailDrafts();
  const saved = drafts.get(email.id);
  const [type, setType] = useState<ChosenEmailType | null>(saved?.type ?? null);
  const analysis = useMemo(() => analyseEmail(email, directory, type), [email, directory, type]);
  // The outcome when the drawer opened. A change made here keeps its confirmation on screen
  // until the user closes the drawer, even though the list reloads behind it.
  const [openedWith] = useState(outcome);

  return (
    <div className="fd-mail">
      <p className="fd-sub">
        {email.fromName === null
          ? t('emails.fromAddress', { address: email.from })
          : t('emails.from', { name: email.fromName, address: email.from })}
        {'. '}
        {receivedText(email, today)}
      </p>
      {analysis.fraud.flagged && (
        <div className="fd-alert" role="alert">
          <p className="fd-mail__alert-title">{t('emails.fraud.title')}</p>
          {analysis.fraud.reasons.map((r) => (
            <p key={r}>{r}</p>
          ))}
          <p>{t('emails.fraud.advice')}</p>
        </div>
      )}
      <h3 className="fd-drawer-heading">{t('emails.message')}</h3>
      {/* Plain text only: the body is never read as HTML or followed as an instruction. */}
      <div className="fd-mail__body" dir="auto">
        {email.body}
      </div>
      <h3 className="fd-drawer-heading">{t('emails.facts')}</h3>
      <Facts rows={analysis.facts} />
      {openedWith ? (
        <Result outcome={openedWith} />
      ) : (
        <Work
          key={type ?? 'rules'}
          analysis={analysis}
          type={type}
          onTypeChange={setType}
          aiEnabled={aiEnabled}
          onClose={onClose}
        />
      )}
    </div>
  );
}

function Result({ outcome }: { readonly outcome: EmailOutcome }) {
  const { sample } = useActions();
  return (
    <>
      <h3 className="fd-drawer-heading">{t('emails.resultTitle')}</h3>
      <p>
        {t(outcome.result === 'replied' ? 'emails.result.sent' : 'emails.result.finished')}.{' '}
        {t(outcome.linkedActionDone ? 'emails.result.linkedDone' : 'emails.result.linkedOff')}
      </p>
      {sample && <p className="fd-sub">{t('emails.result.sample')}</p>}
    </>
  );
}

interface WorkProps {
  readonly analysis: ReturnType<typeof analyseEmail>;
  readonly type: ChosenEmailType | null;
  readonly onTypeChange: (type: ChosenEmailType | null) => void;
  readonly aiEnabled: boolean;
  readonly onClose: () => void;
}

/** The draft, the linked action and the buttons. A new type starts a new draft from the rules. */
function Work({ analysis, type, onTypeChange, aiEnabled, onClose }: WorkProps) {
  const { email } = analysis;
  const drafts = useEmailDrafts();
  const saved = drafts.get(email.id);
  // A saved draft is used only for the type it was saved with.
  const start = saved && saved.type === type ? saved : undefined;
  const proposal = useProposal();
  const formRef = useFocusOnReturn(proposal.review);
  const [variant, setVariant] = useState<DraftVariant>(start?.variant ?? 'standard');
  const [text, setText] = useState(() => start?.text ?? draftReply(analysis, variant) ?? '');
  const [source, setSource] = useState<DraftSource>(start?.source ?? 'rules');
  const [linkedOn, setLinkedOn] = useState(start?.linked ?? true);
  const [message, setMessage] = useState<string | null>(null);
  const [rewriting, setRewriting] = useState(false);
  const [sending, setSending] = useState(false);
  // Possible fraud: the verification task cannot be switched off.
  const linked = analysis.linked !== null && (linkedOn || !analysis.canReply);

  const pickVariant = (next: DraftVariant) => {
    setVariant(next);
    setText(draftReply(analysis, next) ?? '');
    setSource('rules');
    setMessage(null);
  };
  const propose = (reply: string | null) => {
    setMessage(null);
    setSending(reply !== null);
    proposal.propose('handleEmail', { emailId: email.id, reply, linked, type });
  };

  if (proposal.review) {
    return (
      <ActionReview
        review={proposal.review}
        onBack={proposal.clear}
        onClose={onClose}
        confirmLabel={sending ? t('emails.confirmSend') : undefined}
      />
    );
  }

  return (
    <div className="fd-decision" ref={formRef}>
      {analysis.canReply && (
        <>
          <Field
            label={t('emails.type')}
            hint={t('emails.typeFromRules', { type: t(`emailTypes.${analysis.ruleType}`) })}
          >
            <Select
              value={type ?? analysis.ruleType}
              onChange={(_, data) => {
                onTypeChange(isChosenEmailType(data.value) ? data.value : null);
              }}
            >
              {analysis.ruleType === 'needsReview' && (
                <option value="needsReview">{t('emailTypes.needsReview')}</option>
              )}
              {EMAIL_TYPES.map((x) => (
                <option key={x} value={x}>
                  {t(`emailTypes.${x}`)}
                </option>
              ))}
            </Select>
          </Field>
          <div className="fd-mail__draft-head">
            <h3 className="fd-drawer-heading">{t('emails.draftTitle')}</h3>
            <StatusTag tone="neutral">{t(SOURCE[source])}</StatusTag>
          </div>
          <div className="fd-mail__variants" role="group" aria-label={t('emails.variant')}>
            {(['standard', 'short'] as const).map((v) => (
              <Button
                key={v}
                className="fd-touch"
                appearance={variant === v ? 'primary' : 'secondary'}
                aria-pressed={variant === v}
                onClick={() => {
                  pickVariant(v);
                }}
              >
                {t(`emails.variant.${v}`)}
              </Button>
            ))}
          </div>
          <Field label={t('emails.draftTitle')}>
            <Textarea
              textarea={{ dir: 'auto' }}
              value={text}
              maxLength={REPLY_MAX}
              rows={10}
              resize="vertical"
              readOnly={rewriting}
              onChange={(_, data) => {
                setText(data.value);
                setSource('user');
              }}
            />
          </Field>
          <AiRewrite
            enabled={aiEnabled}
            draft={text}
            facts={analysis.facts}
            onBusy={setRewriting}
            onMessage={setMessage}
            onRewritten={(next) => {
              setText(next);
              setSource('ai');
            }}
          />
        </>
      )}
      <h3 className="fd-drawer-heading">{t('emails.linkedTitle')}</h3>
      {analysis.linked ? (
        <>
          <Checkbox
            checked={linked}
            disabled={!analysis.canReply}
            label={linkedActionText(analysis.linked)}
            onChange={(_, data) => {
              setLinkedOn(data.checked === true);
            }}
          />
          {!analysis.canReply && <p className="fd-sub">{t('emails.linked.required')}</p>}
        </>
      ) : (
        <p>{analysis.linkedMissing ?? t('emails.linked.missingTitle')}</p>
      )}
      <div className="fd-actions">
        {analysis.canReply ? (
          <>
            <Button
              appearance="primary"
              className="fd-touch"
              disabledFocusable={proposal.busy || rewriting}
              onClick={() => {
                propose(text);
              }}
            >
              {t('emails.reviewSend')}
            </Button>
            <Button
              className="fd-touch"
              disabledFocusable={rewriting}
              onClick={() => {
                drafts.save(email.id, { text, variant, source, linked: linkedOn, type });
                setMessage(t('emails.saved'));
              }}
            >
              {t('emails.saveDraft')}
            </Button>
            <Button
              className="fd-touch"
              disabledFocusable={proposal.busy || rewriting}
              onClick={() => {
                propose(null);
              }}
            >
              {t('emails.finish')}
            </Button>
          </>
        ) : (
          <Button
            appearance="primary"
            className="fd-touch"
            disabledFocusable={proposal.busy}
            onClick={() => {
              propose(null);
            }}
          >
            {t('emails.reviewFinish')}
          </Button>
        )}
      </div>
      {message !== null && (
        <p role="status" className="fd-mail__message">
          {message}
        </p>
      )}
      {proposal.refusal !== null && (
        <p role="alert" className="fd-refusal">
          {proposal.refusal}
        </p>
      )}
    </div>
  );
}
