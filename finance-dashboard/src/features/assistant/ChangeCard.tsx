import { useEffect, useRef, useState } from 'react';
import { ActionReview } from '@/app/ActionReview';
import { useActions, type ReadyReview } from '@/app/actionsContext';
import { t } from '@/i18n';

interface Props {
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
export function ChangeCard({ review, onEnd }: Props) {
  const actions = useActions();
  const [ended, setEnded] = useState<keyof typeof ENDED | null>(null);
  const confirmed = useRef(false);
  const done = useRef(false);
  const { role } = review.request;

  // A change prepared in one role is not confirmed while the page shows another.
  useEffect(() => {
    if (ended !== null || confirmed.current || actions.role === role) return;
    void actions.cancel(review).finally(() => {
      setEnded('roleChanged');
    });
  }, [actions, review, role, ended]);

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
