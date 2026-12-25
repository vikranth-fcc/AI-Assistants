import { Button } from '@fluentui/react-components';
import { useState } from 'react';
import { ActionReview } from '@/app/ActionReview';
import { useProposal } from '@/app/useProposal';
import { Drawer } from '@/components/Drawer';
import { useDrawerOpener } from '@/components/drawerFocus';
import type { CloseTask } from '@/domain/types';
import { t } from '@/i18n';
import '@/features/approvals/approvals.css';

/** A "Mark done" button for an open close task. The check and the confirmation open in a drawer. */
export function MarkTaskDone({ task }: { readonly task: CloseTask }) {
  const opener = useDrawerOpener();
  const proposal = useProposal();
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    proposal.clear();
  };
  return (
    <>
      <Button
        {...opener}
        className="fd-touch"
        aria-label={t('close.markTask', { task: task.name })}
        onClick={() => {
          setOpen(true);
          proposal.propose('completeCloseTask', { id: task.id });
        }}
      >
        {t('close.markDone')}
      </Button>
      <Drawer open={open} onClose={close} title={t('close.drawerTitle', { task: task.name })}>
        {proposal.review ? (
          <ActionReview review={proposal.review} onBack={close} onClose={close} />
        ) : proposal.refusal !== null ? (
          <p role="alert" className="fd-refusal">
            {proposal.refusal}
          </p>
        ) : (
          <p role="status" className="fd-sub">
            {t('section.loading')}
          </p>
        )}
      </Drawer>
    </>
  );
}
