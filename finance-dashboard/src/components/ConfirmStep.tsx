import { Button } from '@fluentui/react-components';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createConfirmedAction } from '@/domain/actions/confirmation';
import type { ActionResult, ConfirmedAction } from '@/domain/types';
import { t } from '@/i18n';
import './ConfirmStep.css';

interface ConfirmStepProps {
  readonly type: string;
  readonly input: unknown;
  /** What will change, shown before the user confirms. */
  readonly children: ReactNode;
  /**
   * The same check that ran before the summary was shown, over fresh data. Returns a reason, or
   * null if allowed.
   */
  readonly recheck: () => Promise<string | null>;
  readonly onConfirm: (action: ConfirmedAction) => Promise<ActionResult>;
  /** Called by Close, after the action has finished or was refused. */
  readonly onClose: () => void;
  /** Called by Cancel, before anything has happened. Defaults to onClose. */
  readonly onCancel?: () => void;
  /** Shown when the action is done. Defaults to "Done." */
  readonly doneMessage?: string;
  /** Shown after the action is done, for example an Undo button. */
  readonly afterDone?: ReactNode;
  readonly confirmLabel?: string;
  /**
   * Start on Confirm. Off in the assistant, where the user is typing: a held Enter key must never
   * confirm a change.
   */
  readonly focusOnOpen?: boolean;
}

type State =
  | { readonly step: 'ready' }
  | { readonly step: 'working' }
  | { readonly step: 'refused'; readonly reason: string }
  | { readonly step: 'finished'; readonly result: ActionResult };

/**
 * The confirm part of "propose, show, confirm, check again, write, log". The only place that
 * creates a ConfirmedAction: after the user confirms and the check passes again. Cancel changes
 * nothing.
 */
export function ConfirmStep({
  type,
  input,
  children,
  recheck,
  onConfirm,
  onClose,
  onCancel,
  doneMessage,
  afterDone,
  confirmLabel,
  focusOnOpen = true,
}: ConfirmStepProps) {
  const [state, setState] = useState<State>({ step: 'ready' });
  const busy = useRef(false);
  const buttons = useRef<HTMLDivElement>(null);
  const settled = state.step === 'finished' || state.step === 'refused';

  // The summary has just appeared: start on Confirm, which also scrolls it into view.
  useEffect(() => {
    if (focusOnOpen) buttons.current?.querySelector('button')?.focus();
  }, [focusOnOpen]);

  // Confirm is disabled when the action ends: keep keyboard focus in the step, on Close.
  useEffect(() => {
    if (settled) buttons.current?.querySelector<HTMLButtonElement>('button:enabled')?.focus();
  }, [settled]);

  async function confirm() {
    if (busy.current) return;
    busy.current = true;
    setState({ step: 'working' });
    let result: ActionResult;
    try {
      const reason = await recheck();
      if (reason !== null) {
        setState({ step: 'refused', reason });
        return;
      }
      result = await onConfirm(createConfirmedAction(type, input));
    } catch {
      result = { status: 'failed', reason: t('confirm.error') };
    }
    setState({ step: 'finished', result });
  }

  const open = state.step === 'ready' || state.step === 'working';
  return (
    <div className="fd-confirm">
      <div className="fd-confirm__summary">{children}</div>
      <p role="status" className="fd-confirm__message">
        {state.step === 'working' && t('confirm.working')}
        {state.step === 'refused' && t('confirm.refused', { reason: state.reason })}
        {state.step === 'finished' &&
          (state.result.status === 'done'
            ? (doneMessage ?? t('confirm.done'))
            : t('confirm.notDone', { reason: state.result.reason }))}
      </p>
      {state.step === 'finished' && state.result.status === 'done' && afterDone}
      <div className="fd-actions" ref={buttons}>
        {/* Stays in place, disabled, once the action has ended: a second click of a double
            click then does nothing, instead of landing on Close. */}
        <Button
          appearance="primary"
          className="fd-touch"
          disabled={!open}
          disabledFocusable={state.step === 'working'}
          onClick={() => {
            void confirm();
          }}
        >
          {confirmLabel ?? t('confirm.confirm')}
        </Button>
        <Button
          className="fd-touch"
          disabledFocusable={state.step === 'working'}
          onClick={open ? (onCancel ?? onClose) : onClose}
        >
          {open ? t('confirm.cancel') : t('common.close')}
        </Button>
      </div>
    </div>
  );
}
