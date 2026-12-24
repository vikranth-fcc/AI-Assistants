import { type Language } from '@/i18n/language';
import { useAppearance } from '@/features/appearance/appearanceContext';
import { useEffect, useRef, useState } from 'react';
import { ActionReview } from '@/app/ActionReview';
import { useActions, type ReadyReview } from '@/app/actionsContext';
import { t } from '@/i18n';

interface Props {
  /** The language the change was prepared in. */
  readonly language: Language;
  readonly review: ReadyReview;
  /** Called when the card is finished with, so focus can go back to the message box. */
  readonly onEnd: () => void;
}

const ENDED = {
  done: 'assistant.card.done',
  closed: 'assistant.card.closed',
  cancelled: 'assistant.card.cancelled',
  roleChanged: 'assistant.card.roleChanged',
} as const;

/** One proposed change in the conversation: the usual summary, Confirm and Cancel. */
export function ChangeCard({ language, review, onEnd }: Props) {
  const actions = useActions();
  const shown = useAppearance().language;
  const [ended, setEnded] = useState<keyof typeof ENDED | null>(null);
  const confirmed = useRef(false);
  const done = useRef(false);
  const { role } = review.request;

  // A change prepared in one role is not confirmed while the page shows another. A change of
  // language hides the card, so it ends as well.
  useEffect(() => {
    if (ended !== null || confirmed.current || (actions.role === role && shown === language))
      return;
    const why = actions.role === role ? 'cancelled' : 'roleChanged';
    void actions.cancel(review).finally(() => {
      setEnded(why);
    });
  }, [actions, review, role, ended, shown, language]);

  if (ended !== null) {
    return <p className="fd-chat__ended">{t(ENDED[ended], { title: review.summary.title })}</p>;
  }
  return (
    <div className="fd-chat__card">
      <ActionReview
        review={review}
        focusOnOpen={false}
        onConfirmed={() => {
          confirmed.current = true;
        }}
        onDone={() => {
          done.current = true;
        }}
        onBack={() => {
          setEnded('cancelled');
          onEnd();
        }}
        onClose={() => {
          setEnded(done.current ? 'done' : 'closed');
          onEnd();
        }}
      />
    </div>
  );
}
