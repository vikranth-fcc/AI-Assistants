# Step 2. Sample data and calculations

**Plan first.** Needs D365: no.

## Prompt

Read `docs/02-screens-and-kpis.md`, `docs/03-architecture.md` and `docs/08-test-plan.md`.

1. Define all business types in `src/domain/types.ts`.
2. Move the sample data from the script in `prototype/index.html` into typed files in `src/data/sample`. The prototype stores most amounts in thousands. Convert them to full KWD. Purchase order line prices are already in KWD.
3. Write `SampleDataService`, which implements `DataService`. Keep changes in memory.
4. Write each calculation in `docs/02-screens-and-kpis.md` as a pure function in `src/domain/calc`.
5. Write the rule-based sentences in `src/domain/rules`. Return a translation key and values, not finished English text.
6. Write formatters for KWD, thousands, millions, percentages, points and dates.

Test every figure in the tables of `docs/08-test-plan.md`, for every entity and period.

Do not change an expected figure to make a test pass. If one does not match, find out why and tell me.

## Done when

- Every expected figure has a passing test
- Tests cover zero, one item, no items and negative values
- No calculation uses AI or a rounded input
