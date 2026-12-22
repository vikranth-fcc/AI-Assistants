# Finance Agent evaluation: prioritized improvement roadmap

> Status: **Proposal for author decision**, 2026-12-22. RM-01 to RM-23 keep their numbers and have backlog rows FIN-48 to FIN-57 and FIN-68; RM-24 to RM-27 have backlog rows FIN-75 to FIN-78 in the [backlog](../../backlog.md). State on 2026-12-22: RM-24 done in DEV (5 of 5); RM-25 done (12 questions, 11 of 12); RM-26 run, 50 of 63 (chat 36 of 36; no file saved: test accounts lack a OneDrive connection); RM-27 one call and gate comment done, flow alert open; RM-06, RM-07, RM-08, RM-11, RM-12, RM-23 partly done; RM-03 and RM-17 largely done; the rest open. Effort is a rough estimate: S under 2 days, M 2 to 5 days, L over 5 days.

| Priority | Meaning |
|---|---|
| P0 | Security, financial correctness, severe reliability: before any pilot |
| P1 | Major functional, grounding, architecture: before wider use |
| P2 | Performance, usability, reporting |
| P3 | Strategic |

## P0: Critical

| ID | Finding | Description and business impact | Technical impact | Severity | Solution | Components | Depends on | Complexity | Effort | Acceptance | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RM-24 | EV-27 | A total can leave out currencies without saying so; payables understated | Response contract change | Critical | Return per-currency totals, or list left-out currencies with counts, on every single-currency result; the text shows them | `FCC_FinPayablesQueryEngine`, `FCC_FinOpenItemReportEngine`, `FCC_FinanceAgentService`, connector, main text | None | M | M | Every currency shown or named | GRD-09 five times; X++ test with two currencies |
| RM-01 | EV-06 | Reports unproven; wrong numbers trusted | None until compared | High | Reconcile R1 to R10 per dataset with sign-off | datasets, finance owner | Test accounts (FIN-45) | M | L | Every dataset differs from D365 by 0.00 or the difference is explained | Signed sheets |
| RM-02 | EV-07 | Draft definitions with no approver | Definitions drift | High | Name approver; approve or amend each metric | catalogue JSON | Finance owner | S | S | All metrics marked Approved | Catalogue check |
| RM-03 | EV-01, EV-17 | Refusals not proven; identity assumed | Tests meaningless if run as admin | Medium | Clean test users, saved company limits, identity check on log row | roles, connection | Entra, D365 admin | S | S | SEC-01 to SEC-08 pass for single-role user; log shows the end user | Log, test run |
| RM-04 | EV-02 | Dimension restrictions not evaluated | Restricted data shown | High | Evaluate dimension security in ledger engine or limit output | `FCC_FinLedgerReportEngine`, gate | Security owner decision | M | M | DM-03 returns no restricted rows | X++ test, run |
| RM-05 | EV-18 | Injection by returned text untested | Steered answers | Medium | Run SEC-13/14; quote free text; keep tools read-only | agent text | Test data | S | S | Instruction in data never followed | SEC tests |

## P1: High

| ID | Finding | Description and impact | Technical impact | Severity | Solution | Components | Depends on | Complexity | Effort | Acceptance | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RM-06 | EV-11, EV-12 | No pipeline, no golden set | Changes unvalidated | Medium | Pipeline: build, X++ and .NET tests, catalogue and length check; golden set with reference values | `scripts/`, tests | RM-01 | M | L | Paste blocked on failure | Run on a branch |
| RM-07 | EV-09, EV-20 | Overlapping aging and balance routes | Different answers | Medium | One route per question; move old operations out of the agent; rule table | agent texts, connector | RM-01 | M | M | ROUTE-01 to 04 pass | Run |
| RM-08 | EV-08, EV-22 | Model subtotals; no fact/calc/interpretation label | Wrong or blurred totals | Medium | Always use query totals; add labels to answer format | main text | RM-06 | S | S | GRD-01 to 08 pass | Run |
| RM-09 | EV-04 | Cost unbounded | Budget overrun | Medium | Credit limit; compare lighter model on top 20 questions; limit audience for pilot | Copilot Studio | Development head (GEN-02) | S | S | Limit set; cost per question measured | Monitor page |
| RM-10 | EV-05 | Chat text retained without decision | Privacy | Medium | Decide retention and readers; schedule cleanup | log table, role | Author (GEN-03) | S | S | Cleanup scheduled | Log check |
| RM-11 | EV-10 | Text drift and no version | Unknown behavior | Medium | Version marker in text and log; paste checklist | main text, log | None | S | S | Marker visible in log | Log row |
| RM-12 | EV-16 | No correlation ID, tracing, alerts | Slow incidents | Medium | Return ID; Application Insights; alerts | service, response contract | GEN-05 | M | M | Trace from question to call | Incident drill |

| RM-25 | EV-32, EV-23 | Golden set too small to catch EV-27 | Weak gate | Medium | Add currency, refusal, and follow-up questions; run each three times | `golden-set.csv`, scorer | FIN-73 | S | M | EV-27 caught | Scorer run |
| RM-26 | EV-31 | Access evidence out of date | Regression unnoticed | Medium | Extend the matrix to newer datasets and report files; rerun after security changes | `test_access_matrix.py` | Test sign-ins with MFA | S | S | Full run passes | Result file |
| RM-27 | EV-30, EV-28 | Silent flow failures; duplicate calls | Errors and cost | Medium | Alert on failed flow runs; one call for the overdue question; correct the gate comment (EV-29) | flow, main text | None | S | S | Alert received; one call in the log | Injected failure |

## P2: Medium

| ID | Finding | Description and impact | Solution | Complexity | Effort | Acceptance | Verification |
|---|---|---|---|---|---|---|---|
| RM-13 | EV-14 | Per-page totals, full-history reads | Measure; compute totals once; filter requirement for vendor transactions | M | M | P95 target agreed and met | PERF tests |
| RM-14 | EV-03 | Unsigned paging | Sign paging token or use totals only | M | M | PAG-03 | Test |
| RM-15 | EV-13 | Statements, budget, KPI | Profit and loss, balance sheet, budget versus actual from reconciled ledger | L | L | Matches D365 financial reports | Reconciliation |
| RM-16 | EV-19 | Two paths | Decide: deploy or remove API path | S | S | Decision recorded | Doc |
| RM-17 | EV-15, EV-21 | Documents disagree; "tried" state | Add a tried column to capability table | S | S | One statement per fact | Doc check |
| RM-18 | n/a | Executive views | Cash position, close summary, expense movement one-pager | M | M | Reviewed with CFO | Pilot |

## P3: Strategic

| ID | Description | Dependencies |
|---|---|---|
| RM-19 | Variance narrative and root-cause with drill-down on reconciled data | RM-15 |
| RM-20 | Anomaly review items with finance-defined limits and recorded outcomes (U-1 to U-7) | Finance owner |
| RM-21 | Cash-flow forecast | Bank and AR/AP maturity data approved |
| RM-22 | Scheduled insights to named recipients | Scheduling identity, owners |
| RM-23 | Continuous evaluation: weekly golden set run and sampled review of failed questions | RM-06 |

Dependencies shown as IDs refer to rows in this file. A row's "Effort" is a planning estimate, not a commitment.
