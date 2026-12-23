import { Button } from '@fluentui/react-components';
import { useRef, useState, type ReactNode } from 'react';
import { createConfirmedAction } from '@/domain/actions/confirmation';
import type { ActionResult, ConfirmedAction } from '@/domain/types';
import { t } from '@/i18n';
import './ConfirmStep.css';

interface ConfirmStepProps {
  readonly type: string;
  readonly input: unknown;
  /** What will change, shown before the user confirms. */
  readonly children: ReactNode;
  /** The same check that ran before the summary was shown. Returns a reason, or null if allowed. */
  readonly recheck: () => string | null;
  readonly onConfirm: (action: ConfirmedAction) => Promise<ActionResult>;
  readonly onClose: () => void;
  readonly confirmLabel?: string;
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
  confirmLabel,
}: ConfirmStepProps) {
  const [state, setState] = useState<State>({ step: 'ready' });
  const busy = useRef(false);

  async function confirm() {
    if (busy.current) return;
    busy.current = true;
    const reason = recheck();
    if (reason !== null) {
      setState({ step: 'refused', reason });
      return;
    }
    setState({ step: 'working' });
    let result: ActionResult;
    try {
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
            ? t('confirm.done')
            : t('confirm.notDone', { reason: state.result.reason }))}
      </p>
      <div className="fd-actions">
        {open && (
          <Button
            appearance="primary"
            className="fd-touch"
            disabledFocusable={state.step === 'working'}
            onClick={() => {
              void confirm();
            }}
          >
            {confirmLabel ?? t('confirm.confirm')}
          </Button>
        )}
        <Button className="fd-touch" disabledFocusable={state.step === 'working'} onClick={onClose}>
          {open ? t('confirm.cancel') : t('common.close')}
        </Button>
      </div>
    </div>
  );
}
