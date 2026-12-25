import { render, screen } from '@testing-library/react';
import { SampleDataService } from '@/data/sample/SampleDataService';
import type { DataStatus } from '@/domain/types';
import { ActionsProvider } from './ActionsProvider';
import { useActions } from './actionsContext';
import { DataServiceContext } from './dataServiceContext';

function Probe() {
  const actions = useActions();
  return <p>{actions.undo ? 'undo offered' : 'no undo'}</p>;
}

function show(status: DataStatus) {
  render(
    <DataServiceContext.Provider value={new SampleDataService()}>
      <ActionsProvider role="ap" status={status} onChange={() => undefined}>
        <Probe />
      </ActionsProvider>
    </DataServiceContext.Provider>,
  );
}

describe('undo', () => {
  it('is offered with sample data', () => {
    show({ source: 'sample', asOf: '2026-12-23' });
    expect(screen.getByText('undo offered')).toBeInTheDocument();
  });

  it('is never offered in live use, even by a service that has it', () => {
    show({ source: 'live', asOf: '2026-12-23' });
    expect(screen.getByText('no undo')).toBeInTheDocument();
  });
});
