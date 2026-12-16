# Finance Agent evaluation: logging and observability

> Status: **Static audit**, 2026-12-15. Rated against the prompt's list.

## 1. Coverage

| Item to record | State |
|---|---|
| Request ID, conversation ID | Not found. Copilot Studio holds the conversation; the D365 log has no conversation ID (EV-16) |
| User identity reference | Yes: the D365 user of the call |
| User role or context | Not stored; roles read from D365 when needed |
| Legal entity | Yes (company column) |
| Intent | Chat question text for the chat window only |
| Selected tool | Yes (`Operation`) |
| Tool results | Row count, not values ("without financial values") |
| Model and prompt version | **No**; the text has no version line (EV-10) |
| Token usage, credits per question | **No**; the channel returns none, Monitor page shows per agent |
| Duration | `DurationMs` (D365 part only) |
| Errors, authorization denials | Outcome field |
| Grounding evidence | No |
| User feedback | No |
| Evaluation outcomes | No |

## 2. Infrastructure

| Item | State |
|---|---|
| Correlation IDs across services | API path only; direct path does not return one |
| Structured logs | Table `FCC_AgentAuditLog`, no external sink |
| Tracing, dashboards, alerting | None; Application Insights parked (GEN-05) |
| Redaction | Operation rows hold no values; chat turn rows hold question and answer text up to 8,000 characters (EV-05) |
| Access control on logs | Role **Agent request log reader**, all companies; assigned to no one |
| Retention | Manual cleanup job, at least 30 days, never scheduled; period undecided (GEN-03) |
| Azure Monitor, OpenTelemetry fit | Application Insights environment-level telemetry for Copilot Studio is a preview option; D365 side would need its own telemetry |

## 3. Findings

EV-05, EV-15, EV-16 ([register](05-security-and-ai-red-team.md#evidence-register)).

## 4. Recommended telemetry

1. A correlation ID created in D365 and returned in each response; the agent passes it into the chat turn row.
2. A text version stamp in the main text, logged with each chat turn.
3. Counters per day: calls, refusals, authorization denials, errors, p95 duration.
4. Application Insights for the environment, with an alert on error rate and denials.
5. A scheduled cleanup with the agreed retention; review the reader role list quarterly.
6. A weekly review sample of refused and failed questions (GEN-01).
