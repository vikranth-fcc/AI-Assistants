# Finance Agent evaluation: scorecard

> Status: **Re-run**, 2026-12-22. Scale 0 to 5. Confidence: Medium where code and runtime evidence agree, Low where evidence is small or static.

## 1. Scorecard

| # | Dimension | Weight | Score | Before | Confidence | Points | Basis |
|---|---|---:|---:|---:|---|---:|---|
| 1 | Functional Coverage | 8 | 3 | 3 | Medium | 4.8 | 32 datasets; no budget, tax, intercompany, statements |
| 2 | Financial Accuracy | 12 | 2 | NA | Low | 4.8 | Spot checks exact; currency omission; no report reconciliation |
| 3 | Groundedness | 10 | 3 | 3 | Medium | 6.0 | Figures traceable; disclosure inconsistent |
| 4 | Security and Authorization | 12 | 3 | 3 | Medium | 7.2 | Refusals tested; dimension security open; run predates changes |
| 5 | Prompt Injection Security | 6 | 3 | 3 | Low | 3.6 | Read-only limits harm; not tested |
| 6 | AI Tool Architecture | 5 | 4 | 4 | Medium | 4.0 | Governed entry, fixed parameters |
| 7 | Natural-Language Understanding | 4 | 3 | NA | Low | 2.4 | Golden routing passes after one fix; multilingual set not run |
| 8 | Financial Reasoning | 6 | NA | NA | n/a | n/a | Variance and "why" quality not tested |
| 9 | Performance | 5 | 3 | NA | Low | 3.0 | Single-user latency only |
| 10 | Reliability | 5 | 3 | NA | Low | 3.0 | Refusals safe; recent flow and request failures; no failure tests |
| 11 | Logging and Observability | 4 | 3 | 3 | Medium | 2.4 | Correlation ID, version, feedback; no alerts |
| 12 | User Experience | 3 | 3 | 3 | Low | 1.8 | No user study |
| 13 | Reporting and Analytics | 4 | 3 | 2 | Low | 2.4 | Report files with totals and links; no statements |
| 14 | Data Quality and Freshness | 3 | NA | NA | n/a | n/a | No data quality checks |
| 15 | Scalability and Cost | 2 | 2 | 2 | Medium | 0.8 | No limit, no load test |
| 16 | Maintainability | 2 | 3 | 3 | Medium | 1.2 | Clear engines, docs; two paths, full text budget |
| 17 | Testing Maturity | 4 | 3 | 2 | Medium | 2.4 | Access suite, golden set, validation script; no CI, small golden set |
| 18 | Governance | 2 | 2 | 2 | Medium | 0.8 | Approvals, retention, DLP open |
| 19 | Business Value | 2 | NA | NA | n/a | n/a | No pilot |
| 20 | Enterprise AI Maturity | 1 | 2 | 2 | Medium | 0.4 | Level 2 |
| | **Assessed total** | **89** | | | | **51.0** | **57 % of assessed weight** |

Do not quote 51 as a score out of 100: 11 points of weight are unassessed.

## 2. Assessment coverage

| Measure | Value |
|---|---|
| Dimensions assessed | 17 of 20 |
| Weight assessed | 89 % |
| Scenarios in [11](11-test-scenarios.md) run as written | 0 of 148 at scoring; 17 run afterwards as the administrator (see section 4); runtime evidence comes from the access matrix, golden set, log, and table checks |

## 3. Maturity

**Level 2: Connected Assistant.** Permissions and company context are shown; multi-step investigation is not.

## 4. Release gates

| Gate | Result |
|---|---|
| Unauthorized financial data access | None in the second full access run (2026-12-16); later features not covered |
| Cross-user or cross-company leakage | None found; session and cache tests not run |
| Materially incorrect calculation | **Failed: EV-27** (total leaves out a currency without saying so). Afternoon: EV-27 fixed in DEV and retested 5 of 5; the trial balance opening and closing balances differ from the D365 page (EV-33), finance decision open |
| Fabricated figures presented as verified | None found in the answers read |
| Unsafe write operations | None: no write tool |
| Critical unresolved security vulnerability | None confirmed; dimension security open |

**Verdict: Not Production Ready.** After RM-24 is fixed and retested the verdict would be Insufficient Evidence until reconciliation, approvals, and the untested areas are done.

**Afternoon of 2026-12-22.** RM-24 is fixed and retested, but the R7 comparison found EV-33, so the verdict stays Not Production Ready until the finance owner decides the trial balance definition. The scores above were not recalculated; new evidence: golden set 11 of 12, nine datasets compared with D365 pages on samples (R1 to R9), 16 of 17 safe scenarios passed (one not exercised), all as the administrator.
