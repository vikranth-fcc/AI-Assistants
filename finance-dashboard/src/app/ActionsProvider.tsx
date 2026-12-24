import { useMemo, useState, type ReactNode } from 'react';
import { cancelAction, recheckAction, reviewAction } from '@/domain/actions/runner';
import type { ActionResult, DataStatus, Role } from '@/domain/types';
import { ActionsContext, DataVersionContext, type Actions } from './actionsContext';
import { useDataService } from './dataServiceContext';

interface Props {
  readonly role: Role;
  readonly status: DataStatus;
  /** Called after each change, for data the shell itself holds, such as the settings. */
  readonly onChange: () => void;
  readonly children: ReactNode;
}

export function ActionsProvider({ role, status, onChange, children }: Props) {
  const service = useDataService();
  const [version, setVersion] = useState(0);

  const actions = useMemo<Actions>(() => {
    const changed = (result: ActionResult) => {
      if (result.status === 'done') {
        setVersion((v) => v + 1);
        onChange();
      }
      return result;
    };
    // Undo exists only for sample data, and only when the service offers it.
    const undo = status.source === 'sample' ? service.sampleUndo : undefined;
    return {
      role,
      sample: status.source === 'sample',
      review: (type, input, source = 'screen') =>
        reviewAction(service, { type, role, source, input }),
      recheck: (review) => recheckAction(service, review.request),
      confirm: (action) => service.runAction(action).then(changed),
      cancel: (review) => cancelAction(service, review),
      undo: undo ? () => undo.undoLast(role).then(changed) : null,
      canUndo: () => undo?.canUndo() ?? false,
    };
  }, [service, role, status.source, onChange]);

  return (
    <ActionsContext.Provider value={actions}>
      <DataVersionContext.Provider value={version}>{children}</DataVersionContext.Provider>
    </ActionsContext.Provider>
  );
}
