import type { Approval, Role } from '@/domain/types';

export interface OrderLists {
  readonly mine: readonly Approval[];
  readonly others: readonly Approval[];
}

/** Every role sees every order: those at its step, and those with other approvers. Oldest first. */
export function orderLists(role: Role, approvals: readonly Approval[]): OrderLists {
  const orders = approvals
    .filter((a) => a.type === 'purchaseOrder' && a.stage !== undefined)
    .sort((a, b) => b.daysWaiting - a.daysWaiting);
  return {
    mine: orders.filter((a) => a.stage === role),
    others: orders.filter((a) => a.stage !== role),
  };
}
