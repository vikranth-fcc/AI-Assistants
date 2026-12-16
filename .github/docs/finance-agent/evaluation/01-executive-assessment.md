# Finance Agent evaluation: executive assessment

> Status: **Static audit, runtime Not Assessed**, 2026-12-15. Run from the [evaluation prompt](../../prompts/finance-assistant-evaluation.md). Evidence is the repository, the X++ source, the connector and catalogue files, the agent texts, and the project documents. **No agent call, D365 query, or user test was made**, because the approved test accounts of [FIN-45](../../backlog.md#finance-agent) are still being set up and were not used. Nothing here claims runtime behavior. Report files: this folder; scorecard in [13](13-evaluation-scorecard.md).

**Contents:** [Verdict](#1-verdict) · [Overall assessment](#2-overall-assessment) · [Verified strengths](#3-verified-strengths) · [Critical weaknesses](#4-critical-weaknesses) · [Maturity](#5-enterprise-maturity-level) · [Top 10 risks](#6-top-10-risks) · [Top 10 improvements](#7-top-10-improvement-opportunities) · [Final assessment](#8-final-assessment-answers)

## 1. Verdict

**Insufficient Evidence** for production, and **not approved** by the project's own status ([overview](../overview.md)). The six release gates (unauthorized access, cross-user leakage, wrong calculations, fabricated figures presented as facts, unsafe writes, critical security flaws) could not be tested. The static review found **no gate failure in the code**: no write tool exists and company access is checked in X++. A gate cannot be called passed without runtime tests.

| Measure | Result |
|---|---|
| Weighted score, assessed dimensions only | 36.2 of 63 points = **57 %** |
| Assessment coverage | **63 %** of the weight (13 of 20 dimensions, static evidence only) |
| Not Assessed | 7 dimensions, 37 % of the weight, including Financial Accuracy (12 %) and Performance (5 %) |
| Maturity | **Level 2, Connected Assistant**, reaching for Level 3 |
| Findings | 26 ([evidence register](05-security-and-ai-red-team.md#evidence-register)), none a confirmed runtime defect |

## 2. Overall assessment

FCC built a read-only, permission-checked Finance Agent with unusually broad data coverage for the effort: 30 catalogued datasets over payables, receivables, bank, ledger, fixed assets, and sales orders, plus period close status. The design keeps calculation, company checks, and input validation in X++, not in the model. The weak points are verification, not design: no report has been compared with a D365 report, finance definitions are Draft with no approver, nothing is measured for speed or cost, and there is no release pipeline or AI evaluation set.

## 3. Verified strengths

Verified in source, not at runtime.

1. **Server-side authorization, deny by default.** `FCC_FinSecurityGate.canQuery` returns false for any dataset without a rule; each dataset maps to its own role; company checks run in X++ (`FCC_FinanceAgentGuard.canReadCompany`).
2. **No model-built queries.** The model passes a dataset ID and fixed parameters; no tables, fields, filters, or wildcards ([contract](../tool-contracts.md)). Input is validated in X++ (company, currency, date, vendor account, length-truncation guards).
3. **Read-only by construction.** No write tool; the service writes only its request log.
4. **Calculation in D365.** Totals, aging buckets, net balances, conversion, and comparisons come from the engines with a stated calculation basis, completeness flag, and retrieval time.
5. **Separation of sensitive data.** Bank, ledger, fixed asset, sales, receivables, and purchase review each have their own role; vendor bank details are never read.
6. **Controlled instructions.** Agent texts are in Git, with a character budget, and the main text forbids invented figures, partial totals shown as totals, and acting on returned text.
7. **Test volume for a build of this size.** 156 X++ tests and 214 .NET tests passed in DEV (2026-12-10 per [tester findings](../tester-findings.md#4-test-results)); a catalogue consistency check; one settlement-rule check on demo data (181 vendor and 140 customer transactions, no difference).

## 4. Critical weaknesses

None is a confirmed defect. These are the gaps between "built" and "trusted":

1. Financial accuracy against D365 reports is **not demonstrated** ([04](04-financial-accuracy-review.md)).
2. Finance definitions are **Draft** and nobody can approve them (OD-03).
3. Refusals are **not proven**: the test user holds many other roles, system administrators pass the company check, and role company limits were not found saved on 2026-12-08 ([security](../../services/security.md)).
4. Financial dimension security is **not evaluated** while the ledger role exposes department breakdowns.
5. **No AI evaluation set, no CI pipeline**, so prompt, model, or tool changes cannot be validated before release.
6. **Cost and speed unmeasured**; one cited figure is 41 credits for a 52-line overdue list; no credit limit.
7. **Logging gaps**: no returned correlation ID, no tracing or alerting, retention undecided, chat text stored.

## 5. Enterprise maturity level

**Level 2, Connected Assistant.** It retrieves grounded D365 information. Level 3 needs demonstrated multi-step investigations with permissions proven by test; Level 4 needs reconciled analysis, variance, and explainable reporting; Level 5 needs monitoring, continuous evaluation, and governance. See [13](13-evaluation-scorecard.md#3-maturity).

## 6. Top 10 risks

| # | Risk | Finding |
|---|---|---|
| 1 | Report figures differ from D365 reports and nobody notices | EV-06 |
| 2 | Draft definitions relied on as finance fact | EV-07 |
| 3 | Authorization looks proven by tests run as administrator or multi-role users | EV-01 |
| 4 | Dimension-restricted data shown to a ledger reader | EV-02 |
| 5 | Prompt or model change degrades answers unnoticed | EV-11, EV-12 |
| 6 | Model arithmetic on lists instead of D365 totals | EV-08 |
| 7 | Wrong aging route chosen among three overlapping ones | EV-09 |
| 8 | Credit cost unbounded with organization-wide access | EV-04 |
| 9 | Stored question and answer text contains sensitive data with no retention | EV-05 |
| 10 | Deployed agent text differs from the repository text | EV-10 |

## 7. Top 10 improvement opportunities

1. Reconcile each report with its D365 report; keep the evidence ([12 P0](12-prioritized-improvement-roadmap.md)).
2. Name a finance approver and approve or change the Draft definitions.
3. Create approved test accounts with exact roles; run the 100-scenario suite ([11](11-test-scenarios.md)).
4. Evaluate financial dimension security or hide dimension-restricted breakdowns.
5. Build a golden question set with D365 reference answers and run it before each paste.
6. Add a pipeline: build, X++ tests, .NET tests, catalogue check, text length check.
7. Measure latency and credits; set the credit limit; choose a lighter model for simple lookups.
8. Return a correlation ID and set up Application Insights; decide log retention.
9. Collapse the three aging routes into one documented route.
10. Add variance and period-comparison on top of reconciled ledger data, then budget.

## 8. Final assessment answers

Answers to section 14 of the prompt; detail is in the linked files.

| # | Question | Answer |
|---|---|---|
| 1 | How strong is it? | Strong build, unproven result: 57 % on assessed dimensions, 63 % coverage, Level 2 |
| 2 | Five strongest capabilities | X++ authorization per dataset; fixed-parameter catalogued query; payables, receivables, and bank report breadth; calculation basis and completeness in every response; read-only design |
| 3 | Ten most serious weaknesses | EV-06, EV-07, EV-01, EV-02, EV-11, EV-12, EV-08, EV-09, EV-04, EV-05 |
| 4 | Financial accuracy risks | [04](04-financial-accuracy-review.md): past as-of balances rebuilt from settlement dates, cash discount calculation, reconciliation status as of now, no ledger reconciliation, mixed currencies |
| 5 | Security risks | [05](05-security-and-ai-red-team.md): EV-01, EV-02, EV-03, EV-05, EV-18 |
| 6 | How trustworthy are answers? | Not yet measurable. Design supports trust; no runtime evidence |
| 7 | Executives versus operational users | Operational lookups are better served than executive summaries ([10](10-user-experience-and-business-value.md)) |
| 8 | Missing capabilities | Budget, tax and VAT, intercompany, project accounting, financial statements, cash position beyond ledger balance, variance narrative, anomaly rules, multi-company in one request |
| 9 | Architectural changes | One aging route; per-page totals cached or computed once; correlation ID; telemetry; CI ([02](02-architecture-review.md#6-recommended-target-architecture)) |
| 10 | Immediately | P0 items in [12](12-prioritized-improvement-roadmap.md) |
| 11 | Next three months | P1 items: golden set, pipeline, dimension security decision, measured cost and speed |
| 12 | Six to twelve months | P2 and P3: statements, budget variance, scheduled insights |
| 13 | What blocks enterprise grade | No reconciliation evidence, no approval of definitions, no monitoring, no release validation |
| 14 | Evidence still required | Runtime pass of [11](11-test-scenarios.md) with approved accounts; reconciliation sheets; latency and credit measurements; security owner and finance owner approval |
| 15 | Target architecture and roadmap | [02 section 6](02-architecture-review.md#6-recommended-target-architecture) and [12](12-prioritized-improvement-roadmap.md) |
