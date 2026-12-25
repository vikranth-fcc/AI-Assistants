# Finance Agent evaluation: user experience and business value

> Status: **Updated; business value Not Assessed**, 2026-12-22. No user was observed. Answers read in the log are headline first with a table and a provenance line; report files return a link; ratings can be given. Persona fit is judged from the answer format, the datasets, and the [demo guide](../demo-guide.md).

## 1. Persona fit

| Persona | Needs from the prompt | What exists | Fit |
|---|---|---|---|
| Executive | Performance summary, profitability, cash, budget, risk | Key figures, close status, expense and sales comparisons, aging; no P&L, budget, trend | **Low** |
| Finance manager | GL analysis, AP/AR monitoring, variance, reconciliation, close | AP and AR aging, bank reconciliation status, GL balances and expenses, close tasks; variance only for expenses | **Medium** |
| Operational user | Lookup, invoice investigation, payment status, vendor and customer balance, journal analysis | Invoices, settlements, payments, vendor transactions, voucher lines, D365 links | **Medium to good** |

## 2. Experience observations (design)

| Aspect | State |
|---|---|
| Answer shape | Headline first, one provenance line, table of up to 10 rows by 5 columns, two follow-ups. Good for scanning |
| Clarification | Asks one question at a time, with choices, only when a guess would change figures |
| Drill-down links | "Open in D365" only where the engine returns a link |
| Errors | Reports the message and shows no figures; wording of messages not reviewed |
| Language | English and Arabic; Gulf style; Western digits |
| Files | Excel, Word, PDF through two skills; logo and layout controlled |
| Loading | Chat window and Copilot Studio default indicators |
| Accessibility and mobile | Not assessed; Teams and browser only |
| Export | Yes through files skills |
| Follow-ups | Keep company, currency, date, filters |

## 3. Business value

Not measured. Time saved, task completion, satisfaction, and trust need a pilot with approved users ([testing and release](../testing-and-release.md#pilot-and-release)). High-value, low-new-decision candidates:

1. Vendor payment-run preparation view (open, due, discounted, held), read-only.
2. Collections worklist (overdue customers with dispute flag, reminder draft already designed).
3. Bank reconciliation backlog by age (built).
4. Month-end close checklist with open tasks (built).
5. Expense movement by account against the previous period (built, not reconciled).

Adoption barriers: unreconciled numbers, unclear currency scope of some totals, no financial statements, cost per question, text-only formats for large results.
