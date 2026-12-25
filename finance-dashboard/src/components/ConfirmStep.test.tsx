import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { isConfirmedAction } from '@/domain/actions/confirmation';
import type { ActionResult, ConfirmedAction } from '@/domain/types';
import { ConfirmStep } from './ConfirmStep';

function setup(
  options: {
    recheck?: () => string | null;
    onConfirm?: (a: ConfirmedAction) => Promise<ActionResult>;
  } = {},
) {
  const onConfirm = vi.fn(
    options.onConfirm ?? (() => Promise.resolve<ActionResult>({ status: 'done' })),
  );
  const onClose = vi.fn();
  const check = options.recheck ?? (() => null);
  const recheck = vi.fn(() => Promise.resolve(check()));
  render(
    <FluentProvider theme={webLightTheme}>
      <ConfirmStep
        type="approve"
        input={{ id: 'PO-7731' }}
        recheck={recheck}
        onConfirm={onConfirm}
        onClose={onClose}
      >
        <p>Approve purchase order PO-7731</p>
      </ConfirmStep>
    </FluentProvider>,
  );
  return { user: userEvent.setup(), onConfirm, onClose, recheck };
}

describe('ConfirmStep', () => {
  it('shows what will change before anything happens', () => {
    const { onConfirm, recheck } = setup();
    expect(screen.getByText('Approve purchase order PO-7731')).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(recheck).not.toHaveBeenCalled();
  });

  it('checks again on confirm, then passes a real confirmed action', async () => {
    const { user, onConfirm, recheck } = setup();
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(recheck).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    const action = onConfirm.mock.calls[0]?.[0];
    expect(isConfirmedAction(action)).toBe(true);
    expect(action).toMatchObject({ type: 'approve', input: { id: 'PO-7731' } });
    expect(await screen.findByRole('status')).toHaveTextContent('Done.');
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  });

  it('does nothing when the second check fails, and says why', async () => {
    const { user, onConfirm } = setup({ recheck: () => 'The order was approved by someone else.' });
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(
      await screen.findByText(
        'This change is no longer allowed: The order was approved by someone else.',
      ),
    ).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('acts once when Confirm is pressed twice', async () => {
    let finish: (r: ActionResult) => void = () => undefined;
    const { user, onConfirm } = setup({
      onConfirm: () =>
        new Promise<ActionResult>((resolve) => {
          finish = resolve;
        }),
    });
    const button = screen.getByRole('button', { name: 'Confirm' });
    await user.click(button);
    await user.click(button);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Working…');
    finish({ status: 'done' });
    expect(await screen.findByText('Done.')).toBeInTheDocument();
  });

  it('acts once when Confirm is pressed twice while the second check is running', async () => {
    const { user, onConfirm, recheck } = setup();
    const button = screen.getByRole('button', { name: 'Confirm' });
    await Promise.all([user.click(button), user.click(button)]);
    expect(await screen.findByText('Done.')).toBeInTheDocument();
    expect(recheck).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('changes nothing on cancel', async () => {
    const { user, onConfirm, onClose } = setup();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('shows a refusal from the service', async () => {
    const { user } = setup({
      onConfirm: () => Promise.resolve({ status: 'refused', reason: 'Not your approval.' }),
    });
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Not done: Not your approval.');
  });

  it('reports a failure when the service throws', async () => {
    const { user } = setup({ onConfirm: () => Promise.reject(new Error('network')) });
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Not done: Something went wrong. Nothing was changed.',
    );
  });
});
