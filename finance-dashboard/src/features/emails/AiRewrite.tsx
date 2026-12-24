import { Button, Input } from '@fluentui/react-components';
import { useContext, useState } from 'react';
import { AiClientContext } from '@/ai/AiClient';
import type { EmailFact } from '@/domain/rules/emails/analyse';
import { checkRewrite } from '@/domain/rules/emails/rewrite';
import { t } from '@/i18n';

interface Props {
  /** The aiEnabled setting. Off by default. */
  readonly enabled: boolean;
  readonly draft: string;
  readonly facts: readonly EmailFact[];
  readonly onBusy: (busy: boolean) => void;
  readonly onMessage: (message: string) => void;
  /** Called only with text that passed the checks. The user still reviews it. */
  readonly onRewritten: (text: string) => void;
}

/**
 * "Rewrite with AI", one of the three uses of AI (docs/10-programming-first.md). Hidden when
 * aiEnabled is off or no AI service is connected. Everything else works without it.
 */
export function AiRewrite({ enabled, draft, facts, onBusy, onMessage, onRewritten }: Props) {
  const client = useContext(AiClientContext);
  const [how, setHow] = useState('');
  const [busy, setBusy] = useState(false);
  if (!enabled || client === null) return null;

  const rewrite = async () => {
    setBusy(true);
    onBusy(true);
    onMessage(t('emails.ai.working'));
    try {
      const reply = await client.rewriteDraft({
        draft,
        instruction: how.trim() === '' ? t('emails.ai.defaultHow') : how.trim(),
        facts,
      });
      if (reply.status === 'limit') {
        onMessage(t('emails.ai.limit'));
      } else if (reply.status === 'failed') {
        onMessage(t('emails.ai.failed'));
      } else {
        const allowed = [draft, ...facts.map((f) => `${f.label}: ${f.value}`)];
        const checked = checkRewrite(reply.text, allowed);
        if (checked.ok) {
          onRewritten(checked.text);
          onMessage(t('emails.ai.done'));
        } else {
          onMessage(checked.reason);
        }
      }
    } catch {
      onMessage(t('emails.ai.failed'));
    } finally {
      setBusy(false);
      onBusy(false);
    }
  };

  return (
    <div className="fd-mail__ai">
      <Input
        value={how}
        maxLength={200}
        aria-label={t('emails.ai.how')}
        placeholder={t('emails.ai.placeholder')}
        onChange={(_, data) => {
          setHow(data.value);
        }}
      />
      <Button
        className="fd-touch"
        disabledFocusable={busy}
        onClick={() => {
          void rewrite();
        }}
      >
        {t('emails.ai.button')}
      </Button>
    </div>
  );
}
