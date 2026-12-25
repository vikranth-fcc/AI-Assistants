import { useMemo, useState, type ReactNode } from 'react';
import { parsePins, PINS_KEY, togglePin, type Pins } from './pins';
import { PinnedReportsContext, type PinnedReports } from './pinsContext';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

interface Props {
  readonly children: ReactNode;
  /** Where pins are kept. Defaults to this device's local storage. */
  readonly storage?: Store;
}

/** The storage itself can be blocked, so every use of it may fail. */
function load(storage: Store | undefined): Pins {
  try {
    return parsePins((storage ?? window.localStorage).getItem(PINS_KEY));
  } catch {
    return {};
  }
}

function save(storage: Store | undefined, pins: Pins): boolean {
  try {
    (storage ?? window.localStorage).setItem(PINS_KEY, JSON.stringify(pins));
    return true;
  } catch {
    return false;
  }
}

export function PinnedReportsProvider({ children, storage }: Props) {
  const [pins, setPins] = useState<Pins>(() => load(storage));
  const [saved, setSaved] = useState(true);
  const value = useMemo<PinnedReports>(
    () => ({
      pins,
      saved,
      toggle: (role, id, reports) => {
        const next = togglePin(role, id, reports, pins);
        setPins(next);
        setSaved(save(storage, next));
      },
    }),
    [pins, saved, storage],
  );
  return <PinnedReportsContext.Provider value={value}>{children}</PinnedReportsContext.Provider>;
}
