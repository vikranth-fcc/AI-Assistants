# Finance Agent evaluation: performance and reliability

> Status: **Single-user latency measured; load tests and injected failures not run**, 2026-12-22 (FAIL-01, FAIL-02, FAIL-05, PAG-01, PAG-02 run once and passed).

## 1. Latency (request log, 2026-12-16 to 2026-12-22)

| Measure | Count | P50 | P95 | P99 |
|---|---:|---:|---:|---:|
| D365 time per tool call | 925 | 0.34 s | 1.5 s | 8.3 s |
| Answer time seen in the D365 window | 555 | 12.8 s | 27.7 s | 45.8 s |

Most turns are scripted test runs, one user at a time, on demo data. Teams and Copilot Studio turns are not included. The longest turn reached the 120 s window limit of the time (now 300 s). Most of the wait is outside D365: connector, model, and answer writing.

Sales analysis is the slow dataset: average 9.6 s, one call of 151 s on 2026-12-16, none above 60 s since 2026-12-17 (14 calls).

## 2. Reliability

| Situation | Evidence |
|---|---|
| Unauthorized company or dataset | Refused with `AUTHORIZATION_DENIED` (observed many times) |
| Invalid request | Customer aging was rejected 45 times on 2026-12-16 because the skill text sent wrong parameters; fixed, none since |
| Report-file flow | Failed on every run from 2026-12-21 until fixed on 2026-12-22; found by a user, not by an alert (EV-30) |
| Expired sign-in | Reported by the agent in one rate test run of 2026-12-17 instead of an answer |
| Publishing | Copilot Studio refused to publish several times on 2026-12-22 |
| Stale server code after a build | Every sales query failed until the application pool was restarted (2026-12-16) |
| D365 down, timeout, throttling, interrupted or resumed chat | **Not tested** |
| Retries | None on the direct path; the report flow has retry off |

## 3. Scalability and cost

No concurrency test, no throttling, no credit limit. Tokens and credits per question are not measured; the only figure is about 41 credits for a 52-line list (2026-12-08). Run PERF-01 to PERF-06 with 10 and 25 users, and FAIL-03, FAIL-04, FAIL-06 to FAIL-08 with an injected failure ([11](11-test-scenarios.md)), before wider use. FAIL-01 (invalid date), FAIL-02 (unknown company) and FAIL-05 (empty result) passed on 2026-12-22, each answered in 6 to 15 seconds; the first two were caught by the agent before any D365 call.
