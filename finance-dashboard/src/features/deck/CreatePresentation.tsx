import { Button, Dialog, DialogSurface } from '@fluentui/react-components';
import { useState } from 'react';
import { useDrawerOpener } from '@/components/drawerFocus';
import type { DataStatus, Entity, Scope, Settings } from '@/domain/types';
import { t } from '@/i18n';
import { DeckBuilder } from './DeckBuilder';
import { newDeck, type DeckOptions } from './options';

interface Props {
  readonly scope: Scope;
  readonly entities: readonly Entity[];
  readonly settings: Settings;
  readonly status: DataStatus;
}

/** The CFO's "Create presentation" button and the builder it opens. */
export function CreatePresentation({ scope, entities, settings, status }: Props) {
  const opener = useDrawerOpener();
  const [open, setOpen] = useState(false);
  // Kept while the builder is closed, so the user can come back to it.
  const [deck, setDeck] = useState<DeckOptions>(() => newDeck(scope));
  const close = () => {
    setOpen(false);
  };
  return (
    <>
      <Button
        {...opener}
        appearance="primary"
        className="fd-touch"
        onClick={() => {
          // The builder opens on what the screen shows now.
          setDeck((d) => ({ ...d, ...scope }));
          setOpen(true);
        }}
      >
        {t('deck.create')}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(_, data) => {
          setOpen(data.open);
        }}
      >
        <DialogSurface className="fd-deck" aria-label={t('deck.title')}>
          <DeckBuilder
            deck={deck}
            onChange={setDeck}
            entities={entities}
            settings={settings}
            status={status}
            onClose={close}
          />
        </DialogSurface>
      </Dialog>
    </>
  );
}
