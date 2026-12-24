import type { DataService } from '@/data/DataService';
import type {
  Ageing,
  Approval,
  CashForecast,
  CloseTask,
  DepartmentBudget,
  EntityFilter,
  EntityResults,
  OverdueCustomer,
  PromiseToPay,
} from '@/domain/types';

/** Everything the slides are made from. */
export interface DeckData {
  readonly entity: EntityFilter;
  /** Every entity, for the comparison slide. The other slides use the chosen entity. */
  readonly results: readonly EntityResults[];
  readonly ageing: readonly Ageing[];
  readonly forecasts: readonly CashForecast[];
  readonly promises: readonly PromiseToPay[];
  readonly closeTasks: readonly CloseTask[];
  readonly approvals: readonly Approval[];
  readonly customers: readonly OverdueCustomer[];
  readonly budgets: readonly DepartmentBudget[];
}

/** Data for one entity. Calculations apply the period, so changing it loads nothing. */
export async function loadDeckData(service: DataService, entity: EntityFilter): Promise<DeckData> {
  const q = { entity, period: 'month' as const };
  const [results, ageing, forecasts, promises, closeTasks, approvals, customers, budgets] =
    await Promise.all([
      service.getResults({ ...q, entity: 'all' }),
      service.getAgeing(q),
      service.getCashForecast(q),
      service.getPromisesToPay(),
      service.getCloseTasks(q),
      service.getApprovals(q),
      service.getOverdueCustomers(q),
      service.getBudgets(q),
    ]);
  return {
    entity,
    results,
    ageing,
    forecasts,
    promises,
    closeTasks,
    approvals,
    customers,
    budgets,
  };
}
