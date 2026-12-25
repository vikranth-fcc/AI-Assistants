# 2. Screens and calculations

Open `prototype/index.html` in a browser to see each screen. All amounts below are sample data.

## Shared parts

Header, filters, purchase order approvals, emails that need action, reports, assistant, activity log and Appearance panel.

## Finance Manager

| Part | Content |
|---|---|
| Headline | Number of approvals waiting, and how many for more than 5 days. Below it: late close tasks |
| Main chart | Heatmap of approval value by type and waiting time (0–2, 3–5, 6–8, 9+ days) |
| Beside it | Period close ring and open tasks |
| Key figures | Approvals waiting, overdue receivables, overdue payables, bank balance, unreconciled bank lines |
| Panels | Purchase orders, other approvals, emails, receivables and payables by age, budget used by department, bank accounts, reports |

## Accounts Payable Manager

| Part | Content |
|---|---|
| Headline | Overdue payables on hold. Below it: share of overdue, and the oldest hold |
| Main chart | Payments due by week, split into ready to pay and on hold |
| Beside it | Next payment run and its status |
| Key figures | Overdue payables, due next week, invoices with exceptions, days to approve, days to pay |
| Panels | Purchase orders, invoices on hold, emails, reasons for holds, days to approve by month, invoices waiting for approval, largest overdue vendors, reports |

## CFO

| Part | Content |
|---|---|
| Headline | Whether cash falls below the minimum, and when. Below it: the lowest point |
| Main chart | 13-week cash forecast with the minimum line |
| Key figures | Revenue, gross margin, net profit (each against budget, with a trend line), days to collect, days to pay |
| Panels | Purchase orders, budget to actual profit, net profit by entity, commentary for review, emails, other high-value approvals, largest overdue customers, debt and covenants, reports |
| Extra | Create presentation |

If the period is not closed, say the figures are provisional and show the close percentage.

## Calculations

| Figure | Formula |
|---|---|
| Net profit | Revenue − direct cost − staff cost − other cost |
| Gross margin | (Revenue − direct cost) ÷ revenue |
| Against budget, amounts | Actual ÷ budget − 1, as a percentage |
| Against budget, margin | Actual margin − budget margin, in points |
| Overdue | Sum of all ageing groups except "not due" |
| Days to collect (DSO) | Total receivables ÷ revenue of the last 3 months × 91 |
| Days to pay (DPO) | Total payables ÷ direct cost of the last 3 months × 91 |
| Close percentage | Finished tasks ÷ all tasks, rounded |
| Budget used | Used ÷ budget. Near limit from 95%, over budget above 100% |
| Forecast cash | Opening balance + each week's net cash flow |
| Cash warning | First week where the balance is below the minimum |
| Over budget on an order | Order amount − remaining department budget, if above zero |
| Total debt | Sum of the drawn amounts of all facilities |
| Undrawn facilities | Sum of each facility limit less its drawn amount |
| Next repayment | Everything due on the earliest repayment date from today |
| EBITDA (covenants) | Revenue − direct, staff and other costs, for the twelve months to the reporting month |
| Covenant headroom | Limit − actual for a maximum; actual − limit for a minimum |
| Covenant status | Breached when headroom is below zero; near the limit within the warning share of the limit |

- The 91 days match the September to November quarter. In live use, take the actual number of days.
- For more than one entity, add the amounts first, then calculate ratios. Never average percentages.
- Cash minimums are set for each entity. The group minimum is their sum.
- A recorded promise to pay moves that receipt from its current week to the promised week.

## Targets in the sample

| Item | Value |
|---|---|
| Days to collect | 75 |
| Days to pay | 60 |
| Days to approve an invoice | 5 |
| Unreconciled bank lines | 10 |
| High-value limit | KWD 50,000 |

Store targets in settings, not in code.

## Debt and covenants

- Debt, facilities and the next repayment follow the entity filter. Covenants are tested for all entities together. The period filter changes neither.
- Each covenant is a setting: name, the measures above and below the line, maximum or minimum, limit, warning share and certificate date. There is no screen to edit them yet.
- A covenant shows "Not available" when a month or an entity's data is missing, or the figure below the line is zero or less.
- The sample covenants are examples, not from a loan agreement: net debt to EBITDA at most 3.0x, interest cover at least 4.0x, debt service cover at least 1.25x, each warning within 10% of its limit, certificate due 15 January 2027.

## Rule-based sentences

Write these with templates. Do not use AI.

- "Net profit is {amount}, {difference} {above or below} budget."
- "The largest negative effect is {line}, at {amount}."
- "{Entity} is furthest behind, {amount} under its profit budget with gross margin at {x}% against {y}%."
- "Cash falls below the {minimum} minimum in the week of {date}."

Handle singular and plural, zero, and the case where nothing is wrong.

## Reports

| Role | Pinned first | Others |
|---|---|---|
| Finance Manager | Trial balance, Vendor ageing, Customer ageing, Bank reconciliation, Budget vs actual, Ledger transactions | Vendor statement, Customer statement, Open vendor invoices, Payments due, Fixed asset register, Tax report |
| AP Manager | Vendor ageing, Open vendor invoices, Payments due, Invoice matching details, Vendor statement, Payment proposal | Vendor transactions, Purchase accruals, Vendor list |
| CFO | Income statement, Balance sheet, Cash flow statement, Budget vs actual, Results by entity, Cash flow forecast | Top overdue customers, Project profitability, Capital expenditure vs budget, Monthly management pack |

These are business names. Match each one to the client's real D365 menu item in step 14.
