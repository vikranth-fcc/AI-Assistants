# Finance Agent evaluation: functional gap analysis

> Status: **Updated**, 2026-12-22. Classification uses the prompt's scale. **Working** is used only where the agent's figures were checked against D365 tables on DEV: overdue vendor invoices in one currency (partly, see EV-27), customer and vendor net amounts, top customers, trial balance totals. Exchange rate conversion, report files, and sales analysis were exercised with the agent. All other rows are as below. **Built** means code and a catalogue entry exist and X++ tests passed in DEV; **Not Tested** means not tried with the agent. Source: [capabilities](../capabilities.md), [tester findings](../tester-findings.md), `semantic-model/*.json`.

## 1. Module by module

| Module | Implemented (datasets) | Missing | Class |
|---|---|---|---|
| General Ledger | `GL.Expenses` (period, month, department comparisons), `GL.Transactions` (voucher lines), `GL.Balances` (account balances, trial balance of posted lines) | Profit and loss, balance sheet, cash flow; budget; reconciliation of any report to the ledger; other dimensions than main account and department | Built, Not Tested |
| Accounts Payable | `AP.OpenVendorInvoices`, `AP.VendorAging`, `AP.VendorTransactions`, `AP.VendorBalances`, `AP.InvoiceSettlement`, `AP.VendorPayments`, `AP.VendorsInMultipleCompanies`, `AP.DuplicateInvoices`, `AP.InvoiceMatching`, `AP.PurchaseOrderLines`, `AP.ProductReceipts`, `AP.VendorInvoices`, `AP.PaymentJournalLines`; three original operations | Vendor risk score; payment proposal; no write | Built; the three original operations verified live by the author (results not captured) |
| Accounts Receivable | `AR.OpenCustomerInvoices`, `AR.CustomerInvoices`, `AR.CustomerAging`, `AR.CustomerBalances`, `AR.CustomerReceipts`, `AR.PendingTransactions`, `AR.PaymentHistory`; collection reminder draft | Credit limit and collection risk beyond the overdue mark; dunning | Built, Not Tested |
| Cash and Bank | `BANK.Balances` (ledger balance), `BANK.PaymentMethodMovements`, `BANK.Reconciliations`, `BANK.UnreconciledTransactions`, `BANK.Transactions` | Available balance; cash position across accounts as one answer; forecast | Partially Working (Not Tested) |
| Budgeting | None | Budget register entries, budget versus actual (decided B2: no budget comparison) | **Missing** |
| Fixed Assets | `FA.Acquisitions` (one depreciation book) | Depreciation, disposal, register totals | Partially Working (Not Tested) |
| Financial Reporting | Aging, balances, trial balance, key figures (cash, receivables, payables, DSO, DPO, net working position; Draft), report files (PDF, XLSX, CSV, DOCX through a flow) | Statements, consolidation | Partially Working |
| Financial Dimensions | Main account and department only | Other dimensions; dimension security not evaluated | Partially Working |
| Intercompany | `AP.VendorsInMultipleCompanies` (vendors in several companies) only | Intercompany transactions, eliminations | **Missing** |
| Financial Period Close | `getFinancialCloseStatus` (task counts, next tasks; no people) | Close calendar actions, ledger period status | Built, Not Tested |
| Tax and VAT | None in the catalogue | Everything | **Missing** (applicability: **Author review**) |
| Project Accounting | None | Everything | Not Applicable unless FCC uses it (**Author review**) |
| Procurement-related finance | Purchase orders, receipts, vendor invoice review, matching, duplicates, payment journal lines | Three-way match exceptions as a workflow | Built, Not Tested |
| Sales | `SD.SalesOrders`, `SD.SalesAnalysis` (revenue, margin, items, dimensions) | Revenue recognition | Exercised with the agent (10 of 10 questions, 2026-12-17) |
| Exchange rates | `getExchangeRates`, conversion on datasets | Rate history analysis | Exercised with the agent |

## 2. Cross-cutting capability

| Capability | State |
|---|---|
| Transaction drill-down | Grouping levels (Invoice, Vendor, Transaction) and voucher lines; D365 link (`d365Url`) when returned. Not Tested |
| Filtering, sorting, grouping, aggregation | In engines, bounded by contract; top N up to 100 |
| Cross-module queries | One dataset per call; the model joins results of at most 3 calls. No cross-company in one request except the vendor-in-several-companies dataset |
| Period comparison | Expenses, vendor payments, customer outstanding (two periods) |
| Unusual-transaction detection | **Missing** by decision: no fixed limits; the agent lists largest items and never calls anything unusual |
| Executive dashboard, KPI | Key figures on one date; no dashboard or trend |
| Trend or forecast | **Missing** |

## 3. Unsupported user questions (examples from the prompt)

| Question | Result by design |
|---|---|
| "What is our current cash position?" | Bank ledger balances (today's rate) or key figures (posted amounts); no available balance. Partly |
| "Why did expenses increase?" | Expense change by account or department; the "why" is model wording on returned rows. Partly |
| "Compare this quarter with last quarter" | Two stated windows work for expenses; no fiscal quarter resolution documented. Partly |
| "Summarize the company's financial performance" | No profit and loss. Not supported |
| "Explain the main budget variances" | No budget. Not supported |
| "Show overdue customers" | Supported (`AR.OpenCustomerInvoices`, overdue grouped by customer) |
| "Which vendors have the highest unpaid balances?" | Supported through vendor reports (net) or open invoices (gross); routing untested (EV-09) |

## 4. Findings

| ID | Type | Finding |
|---|---|---|
| EV-13 | Missing Capability | Budget, tax and VAT, intercompany, statements, trend, forecast, and available cash are absent |
| EV-21 | Unverified Claim | The documentation counts datasets as "deployed to DEV" while most are "not tried with the agent"; no capability can be called Working |
