import { useMemo, useState, type ReactNode } from 'react';
import { cancelAction, recheckAction, reviewAction } from '@/domain/actions/runner';
import type { ActionResult, DataStatus, Role } from '@/domain/types';
import { ActionsContext, DataVersionContext, type Actions } from './actionsContext';
import { useDataService } from './dataServiceContext';

interface Props {
  readonly role: Role;
  readonly status: DataStatus;
  readonly children: ReactNode;
}

export function ActionsProvider({ role, status, children }: Props) {
  const service = useDataService();
  const [version, setVersion] = useState(0);

  const actions = useMemo<Actions>(() => {
    const changed = (result: ActionResult) => {
      if (result.status === 'done') setVersion((v) => v + 1);
      return result;
    };
    // Undo exists only for sample data, and only when the service offers it.
    const undo = status.source === 'sample' ? service.sampleUndo : undefined;
    return {
      role,
      sample: status.source === 'sample',
      review: (type, input) => reviewAction(service, { type, role, source: 'screen', input }),
      recheck: (review) => recheckAction(service, review.request),
      confirm: (action) => service.runAction(action).then(changed),
      cancel: (review) => cancelAction(service, review),
      undo: undo ? () => undo.undoLast(role).then(changed) : null,
      canUndo: () => undo?.canUndo() ?? false,
    };
  }, [service, role, status.source]);

  return (
    <ActionsContext.Provider value={actions}>
      <DataVersionContext.Provider value={version}>{children}</DataVersionContext.Provider>
    </ActionsContext.Provider>
  );
}
