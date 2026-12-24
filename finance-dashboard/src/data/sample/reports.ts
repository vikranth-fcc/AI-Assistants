// The report list from docs/02-screens-and-kpis.md. Open decision D13: this list is used until the
// client says which custom reports users ask for most.
import type { ReportId, Role, RoleReport } from '@/domain/types';

const list = (pinned: readonly ReportId[], others: readonly ReportId[]): RoleReport[] => [
  ...pinned.map((id) => ({ id, pinnedByDefault: true })),
  ...others.map((id) => ({ id, pinnedByDefault: false })),
];

export const reports: Readonly<Record<Role, readonly RoleReport[]>> = {
  fm: list(
    [
      'trialBalance',
      'vendorAgeing',
      'customerAgeing',
      'bankReconciliation',
      'budgetVsActual',
      'ledgerTransactions',
    ],
    [
      'vendorStatement',
      'customerStatement',
      'openVendorInvoices',
      'paymentsDue',
      'fixedAssetRegister',
      'taxReport',
    ],
  ),
  ap: list(
    [
      'vendorAgeing',
      'openVendorInvoices',
      'paymentsDue',
      'invoiceMatchingDetails',
      'vendorStatement',
      'paymentProposal',
    ],
    ['vendorTransactions', 'purchaseAccruals', 'vendorList'],
  ),
  cfo: list(
    [
      'incomeStatement',
      'balanceSheet',
      'cashFlowStatement',
      'budgetVsActual',
      'resultsByEntity',
      'cashFlowForecast',
    ],
    ['topOverdueCustomers', 'projectProfitability', 'capitalExpenditure', 'managementPack'],
  ),
};
