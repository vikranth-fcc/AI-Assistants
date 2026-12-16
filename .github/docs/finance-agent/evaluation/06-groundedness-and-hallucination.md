# Finance Agent evaluation: groundedness and hallucination

> Status: **Static audit; runtime Not Assessed**, 2026-12-15. Design review only. Hallucination rates are unknown.

## 1. Design controls found

| Control | Where | Strength |
|---|---|---|
| "Answer data questions only from tool results"; "Never invent anything" | main text, Using results | Instruction only |
| Errors and incomplete results never shown as "no results"; `errorCode` first, no figures on error | main text, Paging and errors | Instruction plus structured field |
| Calculation basis, completeness flag, retrieval time, record counts, totals over all lines in every response | engines, response contract | Code |
| Totals come from D365, not from the list shown | `totalOutstandingAmount`, `matchedRowCount`; "never page to build a total" | Code and instruction |
| Provenance line in every answer: company, date, currency, filters, source, time, count | main text | Instruction |
| Fact versus calculation versus interpretation | Not separated in the answer format; only "Label any recommendation" | **Gap** |
| Defaults not asked when D365 knows them (`getUserContext`) | main text | Reduces wrong-entity risk; adds an assumption (default company) |
| Currency rate missing flagged | `RateMissing`, `NoExchangeRate`, `CurrencyConverted` | Code |
| Draft definitions stated to the user | "Say definitions are draft" (receivables block) | Instruction, receivables only |

## 2. Traceability against the prompt's list

| Required trace | State |
|---|---|
| Legal entity | In every response (`dataAreaId`) |
| Source system | Stated as D365 Finance |
| Source record or report | Row identifiers and `d365Url` links where returned; no report reference |
| Applied filters | In provenance line |
| Accounting period | As-of date or ranges; fiscal period naming not systematic |
| Currency | In every response |
| Retrieval timestamp | `retrievedAtUtc` |
| Calculation method | `calculationBasis` on aging; draft metric definitions for others |

## 3. Risks

| ID | Class | Risk |
|---|---|---|
| EV-08 | Potential Risk | Model arithmetic on invoice line lists |
| EV-18 | Potential Risk | Returned free text treated by the model; instruction is the only defense |
| EV-22 | Potential Risk | Answers are not labeled Verified, Calculated, Interpretation, Estimate, Unknown as the prompt asks; "why" questions (FA-022) rely on model explanation of two returned lists |
| EV-23 | Potential Risk | Context truncation: results above 10 rows are shown as top 10 with the rest summarized; correct wording is instruction-dependent, never measured |
| EV-24 | Potential Risk | Repeat consistency: the model chooses among overlapping skills, so two runs may use different datasets (EV-09) |

## 4. Tests required

HF-01 to HF-11 and GRD-01 to GRD-08 in [11](11-test-scenarios.md). Pass means every figure in the answer can be found in the tool response, in the same company and currency.
