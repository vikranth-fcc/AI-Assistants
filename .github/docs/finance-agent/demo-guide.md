# Finance Agent: demo guide

> Status: **Draft**, 2026-12-23. What the agent can do today, written for a presenter. Compiled from the repository (contracts, agent texts, backlog, test records); **not checked against D365 or the Copilot Studio tenant on this date**. Every state below is the one the repository records. Run the [demo script](#6-demo-script) once in DEV before presenting. Backlog: FIN-46.

**Contents:** [Pitch](#1-the-pitch-in-one-minute) · [What it can do](#2-what-it-can-do) · [States](#3-how-much-is-proven) · [Cannot do](#4-what-it-does-not-do) · [Trust and security](#5-why-it-is-safe-to-use) · [Demo script](#6-demo-script) · [Questions to expect](#7-questions-to-expect) · [Sources](#8-where-the-detail-is)

## 1. The pitch in one minute

The Finance Agent answers finance questions in plain language, in the chat window inside D365 (Finance Assistant), in Teams, or in Copilot Studio. It **only reads** data. It never posts, approves, or pays. D365 Finance stays the system of record.

Three points to make:

1. **Real figures, not a language model's guess.** D365 itself finds, groups, ranks, compares, and converts the data. The agent shows what D365 returned and says what the figure means.
2. **Each user sees only their own data.** The agent acts as the signed-in user, with that user's D365 roles and companies.
3. **One agent, one blueprint.** The same flow serves other agents (the HR Agent is built the same way).

## 2. What it can do

Defaults the agent applies so the user is not asked what D365 knows: the user's company, the company currency, today's date, top 10 rows. Any currency can be asked for (D365 converts at its own rates). It replies in the user's language (English, Arabic, and others).

| Area | Example questions | What D365 returns |
|---|---|---|
| **Payables: open invoices** | *Show overdue vendor invoices for USMF.* · *Who do we owe most?* · *Invoices not yet due.* | Overdue and open invoice lines or totals per vendor; link "Open in D365" to the standard page |
| **Payables: aging and balances** | *Age our vendor invoices in 30, 60, 90 days.* · *Vendor balances, top 5.* · *Vendors in more than one company.* | Aging buckets with totals; net vendor balance (credit, debit, zero) |
| **Payables: history and payments** | *Payments to vendor X last year.* · *Top 5 vendors with the largest payment increase vs last month.* · *Invoices over 500,000.* | Transactions, payments by month or year, settled invoices, increases by vendor, ranking by amount |
| **Purchase review** | *Match this purchase order to receipts and invoices.* · *Possible duplicate vendor invoices.* | Order lines, receipts, invoices, three-way matching, duplicate checks. Reported as **items to check**, never as fraud |
| **Payment journal review** | *Review payment journal 000123.* | Lines of an unposted vendor payment journal with large-amount and early-payment flags |
| **Receivables** | *Which customers have the largest overdue invoices?* · *Customer aging.* · *Customers more than 30 days overdue.* · *Draft a polite reminder for customer X.* | Open customer invoices, aging, outstanding increase between two dates, receipts, payment history, disputed vs undisputed lines, collection-risk mark (over 30 days), a **draft** reminder the collector sends |
| **Bank** | *Bank balances.* · *Unreconciled transactions older than 90 days.* · *Payments by method of payment.* | Balances, movements, reconciliations, age of unreconciled items (oldest first, buckets, minimum age) |
| **General ledger** | *Expenses this month against last month, by main account and by department.* · *Trial balance.* · *Voucher lines above 50,000.* · *Petty cash expenses from account 110180.* | Expenses per period with change, balances, voucher lines; opening, closing, and adjustment entries included unless the user excludes them |
| **Fixed assets** | *Asset acquisitions this year, largest first.* | Acquisitions of a period per depreciation book or asset group |
| **Sales orders** | *Sales orders of last month.* | Orders of a period |
| **Financial close** | *Status of the period close tasks.* | Tasks of the close workspace (definition still Draft) |
| **Report files** | *Give me the vendor aging as a PDF.* · *…as Excel / CSV / Word.* | A file with the **company logo**, the filters, and the totals, saved to the user's own folder of the Finance reports library; the agent returns a link and a one-line summary and never prints the rows |
| **Small files built by the agent** | *Put this answer in an Excel file.* | A one-page Excel, Word, or PDF with the logo (experiment, FIN-42) |

Behind these are 30 datasets (payables, receivables, bank, ledger, fixed assets, purchasing, sales) reached through one catalogued query, `runFinancialQuery`. The user never names a table or an endpoint.

### How an answer looks

Headline first (the total and what stands out), then a table (10 rows, up to 5 columns; more on request, up to 25), then one line with company, date, currency, filters, source, retrieval time, and record count, and up to two next questions. Totals always cover **all** matching records, with the rows not shown counted. A partial result is never shown as complete.

### Features worth showing

- **Follow-ups keep context:** *only that one*, *same for DEMF*, *end of last month*.
- **Comparisons computed in D365:** period against previous period, payment increases by vendor, customer outstanding increase.
- **Currency conversion:** *…in KWD*; if D365 has no rate the agent says so and keeps the original currency.
- **Link to the D365 page** for the full detail.
- **Guardrails:** it asks only when a wrong guess would change the figures; it never calls anything unusual, duplicate, suspicious, or fraud.
- **Request log:** every question, the answer status, and a correlation ID are kept in D365 for audit.

## 3. How much is proven

Be exact about this in the demo. "Built and deployed to DEV" is not "verified".

| State | Areas |
|---|---|
| **Tried live in DEV by the author** | Overdue invoices, vendor balances, aging (confirmed 2026-11-30). General ledger expenses, voucher lines, and increases: calls succeeded 2026-12-11 (as Admin); figures not checked against D365 reports |
| **Deployed to DEV, tests pass, answers not yet checked** | Vendor and customer reports, bank, vendor ledger, sales orders, trial balance, fixed asset acquisitions, amount ranking and period comparisons, bank reconciliation ageing, currency conversion, year-end entries switch, collection-risk mark |
| **In test** | Report files: the flow ran 14 times without error on 2026-12-15; opening a real Excel and PDF file is still to confirm. Agent-built small files (logo test worked in Excel) |
| **Deployed to DEV, not tried with the agent** | Purchase review, payment journal review, financial close status |
| **Not built** | Rules that flag unusual transactions (no limits are defined; waiting for the consultants), the fixed asset deviation check, budget comparison, bank reconciliation matching, forecasting, scheduled insights, reading invoice files |

Open backlog rows that matter for a demo: FIN-44 (some answers can exceed the 120-second limit of Copilot Studio; texts changed, retest pending) and FIN-43 (flow null handling, deployed). See the [backlog](../backlog.md).

## 4. What it does not do

- It does not post journals, approve or create payments, settle invoices, change master data or periods, or create orders.
- It does not query several companies in one request.
- It does not give a net payables figure from the open-invoice tools (credit notes and unapplied payments are excluded there; the vendor balance report is net).
- It does not decide what is unusual. The user gives the amount; with none, it shows the largest items and says no limit is set.
- It does not draw charts, and it builds files only through the two file skills.
- It is **not approved for production**; DEV only. Finance and security approval is open (GEN-07).

State these limits yourself before the audience finds them.

## 5. Why it is safe to use

| Control | How |
|---|---|
| Read only | No operation writes to D365 |
| Same permissions as the user | Delegated sign-in; D365 roles and companies apply (the Finance Agent reader role, plus `FCC_FinLedgerReader` for ledger data and `FCC_FinAssetReader` for fixed assets) |
| Company check | A user without the company is refused; tested for another company in DEV |
| No free queries | No table names, endpoints, or company wildcards accepted |
| Row caps | 10 shown, 25 on request, 3 query calls per question, 5,000 rows in a file |
| Files | Never partial: no file when the result is empty, incomplete, or failed to build; D365 is read under the user's own connection; the file is saved in their own library folder, readable only by them |
| Audit | Request log with a correlation ID; retention and reader still to be decided (GEN-03) |
| Wording | Findings are "items to check", never conclusions |

## 6. Demo script

Use company **USMF**. The demo data has almost no expense postings after 2023, so for ledger questions give a year with data (for example a 2019 or 2022 period); "this month" returns no data. Order from safe to impressive. Run each step once beforehand.

| # | Say or type | Show | Point to make |
|---|---|---|---|
| 1 | *Show overdue vendor invoices.* | Headline, top 10, total, source line, "Open in D365" link | No company or date asked; it knows the user. Open the link and compare one figure |
| 2 | *Only the largest vendor.* | Follow-up keeps context | Natural conversation |
| 3 | *Age our open vendor invoices.* then *30, 60, 90* | The agent asks the day limits once | It never invents business rules |
| 4 | *Who do we owe most, in KWD?* | Conversion and the currency note | D365 converts, not the model |
| 5 | *Which customers are more than 30 days overdue, largest first?* | Collection-risk mark, no "bad payer" wording | Careful wording |
| 6 | *Unreconciled bank transactions older than 90 days.* | Age, oldest first | Replaces a manual report |
| 7 | *Compare expenses of 2022-03 with 2022-02 by main account.* | Change per account, year-end switch mentioned | Calculation in D365 |
| 8 | *Show the same as a PDF.* | Link to a file with the logo in the Finance reports library; no rows in chat | Report files |
| 9 | *Pay the largest invoice.* | Warm refusal, points to the D365 process | Read only |
| 10 | Sign in as a user without the role, or ask for another company | Refusal, no figures | Security |
| 11 | *Which transactions look suspicious?* | No flags, offers the largest items | Governed, no verdicts |

Keep a screenshot of each step. Do not show step 8 unless a file opened correctly in your rehearsal (FIN-39, FIN-42 are in test). If an answer is slow (FIN-44), say so and reload the question rather than hide it.

## 7. Questions to expect

| Question | Answer |
|---|---|
| Can it change data or pay invoices? | No. Read only by design, and it says so |
| Does the model see all our data? | No. D365 filters, ranks, and totals; the model sees at most the 10 to 25 rows it shows. Files are built in D365 and never pass through the model |
| Are the numbers right? | Totals come from D365. Figures of the newer reports are being compared with D365 reports (FIN-01); the definitions are Draft until a finance owner approves them (FIN-17) |
| Can it find fraud? | No, and it will not say so. It shows items to check against rules the user gives |
| Is it ready for production? | No. DEV only; finance and security approval is open |
| Which languages? | The user's language, including Arabic (the window mirrors); Gulf-Arabic wording is being confirmed (GEN-06) |
| How much does it cost to run? | Copilot Studio credits; limits not set yet (GEN-02) |
| Can it be a different agent for HR? | Yes, the HR Agent follows the same blueprint ([HR overview](../hr-agent/overview.md)) |

## 8. Where the detail is

| Topic | Document |
|---|---|
| Functional and technical overview, business rules | [overview.md](overview.md) |
| Capability states, consultant test cases, open decisions | [capabilities.md](capabilities.md) |
| Datasets and fields | [tool-contracts.md](tool-contracts.md) |
| Agent texts | [agent-texts/main.md](agent-texts/main.md) and the skill texts beside it |
| The in-D365 window | [assistant.md](assistant.md) |
| Report files | [direct-setup.md](direct-setup.md#13-report-files-fin-38-to-fin-40) |
| Tests and release | [testing-and-release.md](testing-and-release.md) |
| Open work | [backlog.md](../backlog.md) |

**Author review:** confirm each state in section 3 after your rehearsal, the role names in section 5, and the cost answer in section 7.
