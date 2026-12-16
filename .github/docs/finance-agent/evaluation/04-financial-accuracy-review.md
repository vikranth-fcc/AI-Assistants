# Finance Agent evaluation: financial accuracy review

> Status: **Static audit; accuracy Not Assessed**, 2026-12-15. No result was compared with a D365 report for this review. The only reconciliation on record is the author's check of the settlement rule ([tester findings §4](../tester-findings.md#4-test-results)). This file lists calculation risks and the reconciliations to run. It does not use the agent's output as truth.

## 1. Evidence on record

| Check | Result | Limit |
|---|---|---|
| Open amounts against D365 open transactions (read-only query, demo data) | 181 vendor and 140 customer transactions, no difference | Tests the settlement rule, not the report output |
| FA-016 unreconciled bank transactions (3,986, net -91,314,702.93 USD) | Figures correct, read-only query on DEV, 2026-12-10 | One case; ordering caveat noted by the author |
| Overdue invoices and vendor ranking match the database | Passed 2026-11-29 | Three original operations only |
| Report output against D365 reports | **Not done** | All new datasets |

## 2. Calculation risks by topic

| Topic | Risk found in design | Class |
|---|---|---|
| Open items "now" with past as-of date | Original operations return open-now amounts; only overdue changes with the date | Confirmed Design Weakness (EV-20), disclosed in wording |
| Past balances | Rebuilt from settlement dates, "compare with D365" | Potential Risk |
| Cash discount | Calculated from tiers and utilized discount; the "use cash discount" override is unknown once the transaction closes | Potential Risk |
| Reconciliation status | As recorded now even for a past as-of date; an imported statement and its worksheet appear twice | Potential Risk |
| Cancelled payments | Only reversed payments excluded; `VendTrans.Cancel` is unreliable so not used | Potential Risk |
| Currency | Never added across currencies; bank balances converted at the as-of date rate; no rate flagged `NoExchangeRate` | Good design; Not Tested |
| Net versus gross | Open invoice summary excludes credit notes and unapplied payments; vendor balance dataset is net. Two answers to "vendor balance" | Confirmed Design Weakness (EV-09) |
| Counts | One invoice with a payment schedule counts several lines | Disclosed |
| Settlement in another company | Flagged, other transaction not read | Disclosed |
| Multi-currency bank accounts | One row per currency; compare with D365 | Not Tested |
| Fiscal calendar | Ledger calendar periods (consultant Q25); partial period flagged | Not Tested |
| Sign convention | Debit positive (E-4 working default) | Draft |
| Year-end entries | Included by default, switch to exclude (B1) | Not Tested |
| Rounding | Agent told never to round or convert itself; conversion done by D365 | Design good |
| Posted versus unposted | Ledger datasets read posted lines; payment journal lines are unposted by design | Not Tested |
| Revenue versus receipts, expense versus payment | Separate datasets (`GL.Expenses` versus `AP.VendorPayments`); a skill-routing error could mix them | Potential Risk |
| Model arithmetic | "The agent calculates vendor subtotals for overdue lists; check totals on large results" ([overview §6](../overview.md#6-limitations-and-next-steps)). The main text now sends totals to `runFinancialQuery` | Potential Risk (EV-08) |

## 3. Reconciliation plan (needs runtime access)

| # | Agent answer | Authoritative D365 source | Tolerance |
|---|---|---|---|
| R1 | `AP.VendorAging` | Vendor aging report and *Settle transactions* for a discounted invoice | 0.00 per bucket |
| R2 | `AP.VendorTransactions`, `AP.VendorBalances` | Vendor balance report, vendor transactions | 0.00 |
| R3 | `BANK.Balances` | Bank account balance | 0.00 per account |
| R4 | `BANK.Reconciliations` | Bank reconciliation list | exact status |
| R5 | `AR.CustomerAging`, `AR.CustomerBalances` | Customer aging, customer transactions | 0.00 |
| R6 | `AR.PaymentHistory` | Settlement history (*Settle transactions*) | exact |
| R7 | `GL.Balances` | Trial balance | 0.00 per account |
| R8 | `GL.Expenses` | Trial balance by period, and ledger voucher transactions | 0.00 |
| R9 | `AP.VendorPayments` | Payment journal posted, bank transactions | 0.00 |
| R10 | Sub-ledger to ledger | AP and AR control accounts against sub-ledger totals | document differences |

## 4. Findings

| ID | Type | Finding |
|---|---|---|
| EV-06 | Unverified Claim | Report accuracy is unproven for all new datasets; the documentation itself says "not compared with D365 reports" |
| EV-07 | Confirmed Design Weakness | Metric definitions are **Draft**; no named approver ([OD-03](../../finance-intelligence/architecture.md#8-open-decisions)) |
| EV-08 | Potential Risk | Model-side subtotals remain possible when a user asks for invoice lists |
| EV-20 | Confirmed Design Weakness | "As of" means two things across datasets |
