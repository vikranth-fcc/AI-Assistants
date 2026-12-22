# Finance Agent evaluation: logging and observability

> Status: **Source and live log checked**, 2026-12-22.

## 1. Coverage

| Item | State |
|---|---|
| Correlation ID | Returned by every Finance response and stored on the row (FIN-54); none empty since 2026-12-18 |
| Conversation ID | Not stored; tool calls are matched to a question by time only |
| User identity | D365 user of the call |
| Legal entity, operation, dataset, outcome, row count, D365 duration | Stored |
| Text version | `Text=` on catalogued queries; not sent by the report flow; model name not stored |
| Currency and filters of a query | Grouping and metrics stored; currency not, so EV-27 cannot be searched for in the log |
| Tokens and credits | Not available per question |
| User feedback | Helpful / Not helpful with question and answer (1 rating so far) |
| Review | System administrator action lists refused, failed, and Not helpful questions; no named weekly reader |
| Tracing, dashboards, alerts | None (Application Insights parked, GEN-05) |
| Retention | Manual cleanup, never scheduled (GEN-03) |

## 2. Recommended

1. Store the currency and the filters of each query in the log row.
2. Alert on failed flow runs and on error rate.
3. Link tool calls to the chat turn by an ID, so scoring does not depend on timing.
4. Name the weekly reviewer; decide retention and log readers.
