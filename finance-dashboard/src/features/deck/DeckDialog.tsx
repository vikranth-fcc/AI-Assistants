import { Dialog, DialogSurface } from '@fluentui/react-components';
import type { ComponentProps } from 'react';
import { t } from '@/i18n';
import { DeckBuilder } from './DeckBuilder';

type Props = ComponentProps<typeof DeckBuilder> & { readonly open: boolean };

/** The presentation builder in its dialog. Opened from the CFO screen and from the assistant. */
export function DeckDialog({ open, ...builder }: Props) {
  return (
    <Dialog
      open={open}
      onOpenChange={(_, data) => {
        if (!data.open) builder.onClose();
      }}
    >
      <DialogSurface className="fd-deck" aria-label={t('deck.title')}>
        <DeckBuilder {...builder} />
      </DialogSurface>
    </Dialog>
  );
}
