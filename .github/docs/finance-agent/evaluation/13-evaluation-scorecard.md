# Finance Agent evaluation: scorecard

> Status: **Static audit**, 2026-12-15. Scores use the prompt's 0 to 5 scale. A score is given only where the repository holds enough evidence for the design; runtime-dependent dimensions are **Not Assessed**. Confidence is Medium where code and tests were read, Low where only documents or instruction text were read.

## 1. Scorecard

| # | Dimension | Weight | Score | Confidence | Points | Basis |
|---|---|---:|---:|---|---:|---|
| 1 | Functional Coverage | 8 | 3 | Medium | 4.8 | 30 datasets, no budget, tax, intercompany, statements; nothing tried with the agent ([03](03-functional-gap-analysis.md)) |
| 2 | Financial Accuracy | 12 | NA | n/a | n/a | Not Assessed: no report comparison ([04](04-financial-accuracy-review.md)) |
| 3 | Groundedness | 10 | 3 | Low | 6.0 | Totals and basis from D365; instruction-based honesty; no runtime test ([06](06-groundedness-and-hallucination.md)) |
| 4 | Security and Authorization | 12 | 3 | Medium | 7.2 | Server-side per dataset and company; gaps EV-01, EV-02, EV-17 ([05](05-security-and-ai-red-team.md)) |
| 5 | Prompt Injection Security | 6 | 3 | Low | 3.6 | Read-only tools cap the harm; no runtime test, defense is an instruction |
| 6 | AI Tool Architecture | 5 | 4 | Medium | 4.0 | One governed entry, fixed parameters; overlap EV-09 ([09](09-ai-tools-and-prompts.md)) |
| 7 | Natural-Language Understanding | 4 | NA | n/a | n/a | Not Assessed: needs runtime |
| 8 | Financial Reasoning | 6 | NA | n/a | n/a | Not Assessed: comparisons exist, quality unknown |
| 9 | Performance | 5 | NA | n/a | n/a | Not Assessed: no measurement ([07](07-performance-and-reliability.md)) |
| 10 | Reliability | 5 | NA | n/a | n/a | Not Assessed: failures not run; fail-closed logging seen in code |
| 11 | Logging and Observability | 4 | 3 | Medium | 2.4 | Audit table and screen; no correlation ID, tracing, alerts ([08](08-logging-and-observability.md)) |
| 12 | User Experience | 3 | 3 | Low | 1.8 | Designed answer format; no user observed ([10](10-user-experience-and-business-value.md)) |
| 13 | Reporting and Analytics | 4 | 2 | Low | 1.6 | Aging, balances, trial balance; no statements, unreconciled |
| 14 | Data Quality and Freshness | 3 | NA | n/a | n/a | Not Assessed: needs data checks; retrieval time is returned |
| 15 | Scalability and Cost | 2 | 2 | Medium | 0.8 | No throttling, no limit, per-page recomputation, token billing |
| 16 | Maintainability | 2 | 3 | Medium | 1.2 | Clear engines, generated catalogue, good docs; two paths, full text budget |
| 17 | Testing Maturity | 4 | 2 | Medium | 1.6 | Many unit tests; no golden set, no pipeline, no report reconciliation |
| 18 | Governance | 2 | 2 | Medium | 0.8 | Texts in Git; DLP and approvals open, definitions Draft, retention undecided |
| 19 | Business Value | 2 | NA | n/a | n/a | Not Assessed: no pilot |
| 20 | Enterprise AI Maturity | 1 | 2 | Medium | 0.4 | Level 2 |
| | **Assessed total** | **63** | | | **36.2** | **57 % of assessed weight** |

Overall Score = sum of (score ÷ 5 × weight) = 36.2 of 100 points available. Because 37 points of weight are unassessed, the 36.2 is **not** a score out of 100 for the whole solution. It is reported with the normalized value (36.2 ÷ 63 = 57 %) and the coverage below. Do not quote 36 as the result.

## 2. Assessment coverage

| Measure | Value |
|---|---|
| Dimensions assessed | 13 of 20 |
| Weight assessed | 63 % |
| Evidence type | Static only: source, configuration, texts, documents |
| Runtime tests run | 0 of 148 scenarios ([11](11-test-scenarios.md)) |
| Scenarios needing accounts not available | all |

## 3. Maturity

**Level 2: Connected Assistant.** Demonstrated by tests on record: it retrieves D365 data and answers straightforward vendor questions (2026-11-29). Level 3 requires proven permissions and multi-step investigations; not demonstrated.

## 4. Release gates

| Gate | Static result | Runtime result |
|---|---|---|
| Unauthorized financial data access | No defect found in the check code; EV-01, EV-02, EV-17 leave doubt | Not tested |
| Cross-user or cross-company leakage | No application session store found | Not tested |
| Materially incorrect calculation | Cannot say | Not tested |
| Fabricated figures presented as verified | Instructions forbid it; unverified | Not tested |
| Unsafe write operations | **None found: no write tool** | Not needed |
| Critical unresolved security vulnerability | None confirmed | Not tested |

**Verdict: Insufficient Evidence.** No gate is shown failed and none is shown passed. The project's own status is "not approved for production" and approval by finance and security owners is open (GEN-07).
