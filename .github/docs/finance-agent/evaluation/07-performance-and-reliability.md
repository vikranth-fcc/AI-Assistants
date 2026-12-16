# Finance Agent evaluation: performance and reliability

> Status: **Performance Not Assessed; reliability partly assessed from code**, 2026-12-15. No latency, concurrency, or failure test was run.

## 1. Measurements on record

| Measure | Value | Source |
|---|---|---|
| One overdue list, 52 lines in 6 pages | about 41 Copilot credits (preview, 2026-12-08) | [agent operations](../../services/agent-operations.md#1-cost-and-speed) |
| Runs of one question (refusal only, no invoice tool) | 11–50 seconds, 3.6 to 13 credits | [agent operations §3](../../services/agent-operations.md#3-measuring-a-change) |
| First call after a web server restart | `getUserContext` 27.6 s in D365, then 0.4 s | same |
| P50, P95, P99, concurrency, tokens per request | **None** | gap |

These are not a baseline: no invoice tool ran in the timed runs.

## 2. Bottleneck candidates found in code and docs

| ID | Candidate | Basis |
|---|---|---|
| EV-14 | Totals recomputed over all matching records on every page | [tester findings §5](../tester-findings.md#5-limits-and-risks) |
| EV-14 | Vendor transactions without a vendor filter read the whole history | same |
| EV-25 | Warm-up after restart makes the first call slow; not planned for | agent operations |
| EV-26 | `DurationMs` excludes sign-in, connector, model, and log write, so D365 time is only part of the wait | [agent operations](../../services/agent-operations.md#2-what-is-tracked) |
| EV-04 | Microsoft Copilot harness bills tokens; long result tables and many calls cost more | agent operations |

## 3. Reliability in code

| Situation | Handling found | Class |
|---|---|---|
| Invalid input | `INVALID_PARAMETER` inside a 200 response; instruction: report the message, show no figures | Designed |
| Unauthorized company | `AUTHORIZATION_DENIED`, no hint whether the company exists | Designed |
| Logging fails | Nothing is returned (fail closed) | Designed |
| Missing exchange rate | Flag, amounts kept in own currency | Designed |
| Incomplete result | `isComplete`; instruction forbids partial totals | Designed |
| D365 down, timeout, authentication expiry, rate limit, interrupted request | Not found in X++; connector and Copilot Studio behavior. **Paging, timeouts, failures: not run** ([overview §5](../overview.md#5-test-status)) | Not Tested |
| Retries | None found in the direct path | Not Tested |
| Conversation resume | Platform behavior | Not Tested |

## 4. Scalability

No throttling or rate limit is implemented (EV-04). Page size is capped at 100 and calls at 3 per question. FCC-wide adoption needs the load test below.

## 5. Tests to run

PERF-01 to PERF-06 and FAIL-01 to FAIL-08 in [11](11-test-scenarios.md): measure ten runs each of a lookup, an aggregate, and a three-call investigation; then 10 and 25 concurrent users on DEV. Record P50, P95, P99, timeouts, credits, and tokens, and discard the first call after a restart.
