import { Button } from '@fluentui/react-components';
import { useEffect, useRef, useState } from 'react';
import { ConfirmStep } from '@/components/ConfirmStep';
import { Facts } from '@/components/Facts';
import { confirmedInput } from '@/domain/actions/runner';
import type { ActionResult } from '@/domain/types';
import { t } from '@/i18n';
import { useActions, type ReadyReview } from './actionsContext';
import './ActionReview.css';

interface Props {
  readonly review: ReadyReview;
  /** After Cancel: back to where the user started. */
  readonly onBack: () => void;
  /** After the change has finished or was refused. */
  readonly onClose: () => void;
  /** Called when the user confirms, before the change is made. */
  readonly onConfirmed?: () => void;
  /** Called when the change has been made. */
  readonly onDone?: () => void;
  /** The confirm button's text, when "Confirm" is not clear enough. */
  readonly confirmLabel?: string | undefined;
  /** See ConfirmStep. */
  readonly focusOnOpen?: boolean;
}

/** Shows what will change, asks for confirmation, and makes the change. */
export function ActionReview({
  review,
  onBack,
  onClose,
  onConfirmed,
  onDone,
  confirmLabel,
  focusOnOpen = true,
}: Props) {
  const actions = useActions();
  const { summary } = review;
  const done = actions.sample
    ? t('review.doneSample', { result: summary.result })
    : t('review.done', { result: summary.result });
  return (
    <div className="fd-review">
      <h3 className="fd-review__title">{t('review.check')}</h3>
      <ConfirmStep
        type={review.request.type}
        input={confirmedInput(review)}
        recheck={() => {
          onConfirmed?.();
          return actions.recheck(review);
        }}
        onConfirm={async (action) => {
          const result = await actions.confirm(action);
          if (result.status === 'done') onDone?.();
          return result;
        }}
        onCancel={() => {
          void actions.cancel(review).finally(onBack);
        }}
        onClose={onClose}
        doneMessage={done}
        focusOnOpen={focusOnOpen}
        {...(confirmLabel === undefined ? {} : { confirmLabel })}
        afterDone={review.undoable && actions.undo ? <UndoButton /> : undefined}
      >
        <p className="fd-review__name">{summary.title}</p>
        <Facts
          rows={[...summary.rows, { label: t('review.whatHappens'), value: summary.result }]}
        />
        {summary.warning !== null && <p className="fd-review__warning">{summary.warning}</p>}
      </ConfirmStep>
    </div>
  );
}

/** Sample data only. */
function UndoButton() {
  const actions = useActions();
  const [result, setResult] = useState<ActionResult | null>(null);
  const message = useRef<HTMLParagraphElement>(null);
  // The Undo button goes away: keep keyboard focus here, on the result.
  useEffect(() => {
    if (result !== null) message.current?.focus();
  }, [result]);
  if (!actions.undo) return null;
  const undo = actions.undo;
  if (result !== null) {
    return (
      <p ref={message} tabIndex={-1} role="status" className="fd-review__undone">
        {result.status === 'done' ? t('review.undone') : result.reason}
      </p>
    );
  }
  return (
    <div className="fd-actions">
      <Button
        className="fd-touch"
        onClick={() => {
          void undo().then(setResult);
        }}
      >
        {t('review.undo')}
      </Button>
    </div>
  );
}
