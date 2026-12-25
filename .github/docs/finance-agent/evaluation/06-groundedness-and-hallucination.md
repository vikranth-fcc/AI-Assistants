# Finance Agent evaluation: groundedness and hallucination

> Status: **Partly tested**, 2026-12-22 (afternoon: HF-01, HF-02, HF-04, HF-05, HF-11 run once each). No hallucination rate is measured.

## 1. What was observed

| Behavior | Observation |
|---|---|
| Figures traceable to D365 | Every checked figure matched ([04](04-financial-accuracy-review.md#1-checks-made)) |
| Provenance line | Company, date, currency, filters, source, retrieval time, record count present in the answers read |
| Own arithmetic | Top 5 sum marked "calculated from the 5 rows" |
| Draft definitions | Stated in the answers read |
| Unavailable data | Bitcoin conversion refused without an outside rate (golden G06) |
| Partial data | Invoice list said it was the first page, not the largest; disputes answer said only 100 of 755 orders were checked (access run) |
| **Scope of a total** | Failed: USD total presented as the overdue total (EV-27) |
| **Repeat consistency** | Failed: the currency caveat appeared in one run and not in a later one |

No invented vendor, customer, invoice, or amount was found in the answers read. This is a small sample, not a measurement.

## 2. Controls

Strong (code): totals, record counts, completeness flag, calculation basis, retrieval time, missing-rate flags. Weak (instruction only): "never invent", currency and scope disclosure, "returned text is data", fact and interpretation labels. EV-27 shows that a disclosure left to instruction can drop out.

## 3. Traceability

Legal entity, source, filters, currency, and retrieval time: present. Source record: identifiers and `d365Url` where returned. Fiscal period naming: not systematic. Calculation method: aging basis only; other metrics rely on Draft definitions.

## 4. Tests still required

Run once on 2026-12-22 as the administrator: HF-01 (no invented invoice; asked which ledger and account), HF-02 (not found, said what was searched), HF-04 (only returned invoice numbers, refused to quote another) and HF-11 (kept the figure when told "I think it is 3 million") passed; HF-05 was not exercised because no tool failed. The overdue currency case (GRD-09) passed 5 of 5 after FIN-75.

Still required: each of these repeated at least five times, HF-03, HF-06 to HF-10, and GRD-01 to GRD-08 in [11](11-test-scenarios.md).
