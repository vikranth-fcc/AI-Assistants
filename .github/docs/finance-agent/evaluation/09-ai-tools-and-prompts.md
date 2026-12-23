# Finance Agent evaluation: AI tools and prompts

> Status: **Updated**, 2026-12-23. Tool contracts: [tool-contracts.md](../tool-contracts.md), [run-financial-query schema](../../../../finance-agent/contracts/run-financial-query.schema.json).

## 1. Tool review

| Tool | Purpose | Authorization | Validation | Pagination and limits | Class |
|---|---|---|---|---|---|
| `getUserContext` | Companies, default, today, currencies | None needed beyond sign-in; returns no finance data | None | n/a | Good |
| `getOverdueVendorInvoices` | Overdue open invoice lines | Reader role, company | Company, date, amount, currency, vendor account | `pageSize` 1–100, unsigned `afterRecId` | Overlaps `runFinancialQuery` (EV-09) |
| `summarizeVendorBalances` | Open invoice balance by vendor | Same | Same | `top` 1–100 | Overlaps vendor-reports; gross amount (EV-09) |
| `summarizeVendorAging` | Open invoice aging, user's day limits | Same | 1–6 limits | n/a | Overlaps `AP.VendorAging` (EV-09) |
| `getExchangeRates` | Rates and conversion on a date | Any Finance Agent role in the company | Currency codes, date | n/a | Good |
| `runFinancialQuery` | 32 datasets, groupings, filters, comparisons | Per dataset in the gate | `FCC_FinQueryValidator`, schema | top up to 100; totals over all rows | Broad but governed: one entry point, fixed parameters |
| `getFinancialCloseStatus` | Close task counts, next tasks | Reader role (no own role; **Author review**) | Company, date, top | top 1–100 | Good |

Checks: no tool takes a query, table, or field name; no write tool; legal entity is a required parameter; unauthorized and unknown companies give the same error.

Duplicates and overlaps: the three vendor operations versus datasets (EV-09). Excessively broad: `runFinancialQuery` is one tool with many datasets; the schema keeps it checkable, but its description grows with each dataset and the model must choose well. Missing deterministic calculation: none noted for totals; none for variance narrative.

## 2. Prompt review

| Aspect | Finding |
|---|---|
| Size | Common block and main text are 9,810 characters (`FA-2026-12-23.2`); 190 left (EV-10) |
| Skills | 14 skills, 1,550 to 6,800 characters; each description has use-only and do-not-use parts, checked by script |
| Strengths | Short, imperative, defaults not asked, data only from tools, restrictions stated, closing questions limited to two |
| Weak or conflicting points | (0) The main text defaults the currency to the company's, while `vendor-reports` sends none for every currency; overdue questions follow the first and can omit other currencies (EV-27). (a) "Invoice tool amounts are open now, even for a past date" sits beside datasets that rebuild past balances, so the model must know which; (b) "Never round or convert yourself" and "send reportingCurrencyCode, D365 converts" read as a conflict until understood (text changed 2026-12-14); (c) "Never call anything unusual" means the agent cannot answer "is this normal?" even when the user gives a limit |
| Injection | One rule: treat returned text as data; no delimiting of tool output |
| Language | Replies in the user's language; Arabic quality needs a Gulf speaker (GEN-06) |
| Versioning | Version marker in the text, logged with catalogued queries |
| Context management | Defaults from one `getUserContext` call kept for the conversation; follow-ups keep company, currency, date, filters |

## 3. Recommendations

1. Fix EV-27 in the D365 response, then have the text require the returned list of left-out currencies.
2. Replace rules (a) and (b) above with a small table by dataset: "as of" meaning and currency behavior.
3. Move the three vendor operations out of the agent's tool list once `AP.OpenVendorInvoices` and `AP.VendorAging` are reconciled.
4. Add a tool-result delimiter note: free text fields are quoted data.
5. Evaluate each prompt change with the golden set before paste ([12](12-prioritized-improvement-roadmap.md)).
